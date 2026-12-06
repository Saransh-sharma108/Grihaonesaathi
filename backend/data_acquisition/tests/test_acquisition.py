import unittest
from datetime import datetime, timezone, timedelta

from backend.data_acquisition.engine.normalizer import Normalizer
from backend.data_acquisition.engine.deduplicator import Deduplicator
from backend.data_acquisition.engine.availability import AvailabilityEngine
from backend.data_acquisition.sources.regional_housing_board import RegionalHousingBoardAdapter
from backend.data_acquisition.sources.open_syndicate import OpenSyndicateAdapter
from backend.data_acquisition.sources.ninety_nine_acres import NinetyNineAcresAdapter
from backend.data_acquisition.sources.magicbricks import MagicbricksAdapter
from backend.data_acquisition.sources.housing import HousingAdapter
from backend.data_acquisition.sources.nobroker import NoBrokerAdapter

class TestNormalizer(unittest.TestCase):
    def test_normalize_money(self):
        self.assertEqual(Normalizer.normalize_money(25000), 25000.0)
        self.assertEqual(Normalizer.normalize_money("₹ 35,000 / month"), 35000.0)
        self.assertEqual(Normalizer.normalize_money("1.2 Lakh"), 120000.0)
        self.assertEqual(Normalizer.normalize_money("45k"), 45000.0)
        self.assertEqual(Normalizer.normalize_money("1.5 Cr"), 15000000.0)

    def test_normalize_area(self):
        self.assertEqual(Normalizer.normalize_area_sqft(1200, "sqft"), 1200.0)
        # 100 sq.yards = 900 sqft
        self.assertAlmostEqual(Normalizer.normalize_area_sqft(100, "sqyards"), 900.0, places=1)
        # 100 sq.meters = 1076.39 sqft
        self.assertAlmostEqual(Normalizer.normalize_area_sqft(100, "sqm"), 1076.39, places=1)
        # 4 marla = 900 sqft (standard Punjab/Haryana 225 sqft/marla)
        self.assertAlmostEqual(Normalizer.normalize_area_sqft(4, "marla"), 900.0, places=1)

    def test_normalize_category(self):
        self.assertEqual(Normalizer.normalize_category("flat"), "APARTMENT")
        self.assertEqual(Normalizer.normalize_category("independent kothi floor"), "INDEPENDENT_HOUSE")
        self.assertEqual(Normalizer.normalize_category("villa"), "VILLA")
        self.assertEqual(Normalizer.normalize_category("paying guest accommodation"), "PG")
        self.assertEqual(Normalizer.normalize_category("studio apartment"), "STUDIO")

    def test_normalize_furnishing(self):
        self.assertEqual(Normalizer.normalize_furnishing("fully furnished"), "FULLY_FURNISHED")
        self.assertEqual(Normalizer.normalize_furnishing("semi-furnished"), "SEMI_FURNISHED")
        self.assertEqual(Normalizer.normalize_furnishing("unfurnished"), "UNFURNISHED")

    def test_normalize_state(self):
        self.assertEqual(Normalizer.normalize_state("NCT of Delhi"), "Delhi (NCT)")
        self.assertEqual(Normalizer.normalize_state("punjab"), "Punjab")
        self.assertEqual(Normalizer.normalize_state("jammu & kashmir"), "Jammu & Kashmir")
        self.assertEqual(Normalizer.normalize_state("haryana"), "Haryana")
        self.assertEqual(Normalizer.normalize_state("himachal pradesh"), "Himachal Pradesh")

    def test_validate_coordinates(self):
        # Valid Indian coordinates (Delhi, Shimla, Srinagar)
        self.assertTrue(Normalizer.validate_coordinates(28.6139, 77.2090))
        self.assertTrue(Normalizer.validate_coordinates(31.1048, 77.1734))
        self.assertTrue(Normalizer.validate_coordinates(34.0837, 74.7973))
        # Invalid coordinates (outside India)
        self.assertFalse(Normalizer.validate_coordinates(51.5074, -0.1278)) # London
        self.assertFalse(Normalizer.validate_coordinates(0.0, 0.0)) # Null Island

    def test_mask_phone_dpdp_compliance(self):
        masked, phone_hash = Normalizer.mask_phone("+91 98100 12345")
        self.assertTrue(masked.startswith("+91 98XXX"))
        self.assertEqual(len(masked), 15) # "+91 98XXX XXXXX"
        self.assertTrue(len(phone_hash) > 20)
        # Same phone generates deterministic pseudonymized hash
        _, second_hash = Normalizer.mask_phone("+91 98100 12345")
        self.assertEqual(phone_hash, second_hash)


class TestDeduplicator(unittest.TestCase):
    def setUp(self):
        self.dedup = Deduplicator()

    def test_haversine_distance(self):
        # Hauz Khas to IIT Delhi (approx ~1.2 km)
        dist_m = Deduplicator.haversine_distance_meters(28.5494, 77.2001, 28.5450, 77.1926)
        self.assertTrue(800 < dist_m < 1500)

        # Same location
        dist_zero = Deduplicator.haversine_distance_meters(28.5494, 77.2001, 28.5494, 77.2001)
        self.assertAlmostEqual(dist_zero, 0.0, places=2)

    def test_duplicate_match(self):
        canonical = {
            "title": "Spacious 3 BHK in Sector 70 Mohali",
            "category": "APARTMENT",
            "bhk": 3,
            "monthly_rent_paise": 3000000,
            "carpet_area_sqft": 1500,
            "latitude": 30.7029,
            "longitude": 76.7083
        }
        candidate_duplicate = {
            "title": "3BHK Luxury Flat Sector 70 SAS Nagar",
            "category": "APARTMENT",
            "bhk": 3,
            "financials": {"monthly_rent": 30000},
            "carpet_area_sqft": 1500,
            "location": {"latitude": 30.7032, "longitude": 76.7085} # ~40m away
        }
        score, factors = self.dedup.calculate_similarity(canonical, candidate_duplicate)
        self.assertGreaterEqual(score, 0.75)
        self.assertTrue(any("PROXIMITY" in f for f in factors))
        self.assertIn("EXACT_BHK_MATCH", factors)

    def test_distant_non_duplicate(self):
        canonical = {
            "title": "Spacious 3 BHK in Sector 70 Mohali",
            "category": "APARTMENT",
            "bhk": 3,
            "monthly_rent_paise": 3000000,
            "carpet_area_sqft": 1500,
            "latitude": 30.7029,
            "longitude": 76.7083
        }
        candidate_distant = {
            "title": "1 BHK Studio in South Delhi",
            "category": "STUDIO",
            "bhk": 1,
            "financials": {"monthly_rent": 15000},
            "carpet_area_sqft": 500,
            "location": {"latitude": 28.5494, "longitude": 77.2001} # 250km away
        }
        score, factors = self.dedup.calculate_similarity(canonical, candidate_distant)
        self.assertLess(score, 0.30)


class TestAvailabilityAndFreshness(unittest.TestCase):
    def test_freshness_decay(self):
        now = datetime.now(timezone.utc)
        # Day 0: Freshness should be 1.00
        score_day0 = AvailabilityEngine.calculate_freshness_score(now.isoformat())
        self.assertEqual(score_day0, 1.0)

        # Day 30: Freshness score should decay to approximately ~0.50
        day30 = (now - timedelta(days=30)).isoformat()
        score_day30 = AvailabilityEngine.calculate_freshness_score(day30)
        self.assertTrue(0.45 <= score_day30 <= 0.55)

        # Day 60: Freshness score should decay to approximately ~0.25
        day60 = (now - timedelta(days=60)).isoformat()
        score_day60 = AvailabilityEngine.calculate_freshness_score(day60)
        self.assertTrue(0.20 <= score_day60 <= 0.30)

        # Day 200: Minimum floor score should not drop below 0.10
        day200 = (now - timedelta(days=200)).isoformat()
        score_day200 = AvailabilityEngine.calculate_freshness_score(day200)
        self.assertEqual(score_day200, 0.10)

    def test_evaluate_status(self):
        now = datetime.now(timezone.utc).isoformat()
        stale_45d = (datetime.now(timezone.utc) - timedelta(days=45)).isoformat()

        # Partner listing under 30 days -> PARTNER_SUPPLIED
        status1 = AvailabilityEngine.evaluate_status("src-partner-feed", last_confirmed_at=now)
        self.assertEqual(status1, "PARTNER_SUPPLIED")

        # Listing older than 30 days without sync -> AVAILABILITY_UNCONFIRMED
        status2 = AvailabilityEngine.evaluate_status("src-partner-feed", last_confirmed_at=stale_45d)
        self.assertEqual(status2, "AVAILABILITY_UNCONFIRMED")


class TestLegalGuardsAndAdapters(unittest.TestCase):
    def test_competitor_adapters_are_blocked(self):
        adapters = [
            NinetyNineAcresAdapter(),
            MagicbricksAdapter(),
            HousingAdapter(),
            NoBrokerAdapter()
        ]
        for adapter in adapters:
            perm = adapter.inspect_permissions()
            self.assertEqual(perm["status"], "BLOCKED")
            self.assertTrue(len(perm.get("block_reason", "")) > 10)
            # Attempting to fetch listings from blocked source must raise PermissionError
            with self.assertRaises(PermissionError):
                adapter.fetch_listings()

    def test_authorized_adapters_are_approved(self):
        housing_board = RegionalHousingBoardAdapter()
        syndicate = OpenSyndicateAdapter()

        perm_hb = housing_board.inspect_permissions()
        perm_syn = syndicate.inspect_permissions()

        self.assertEqual(perm_hb["status"], "APPROVED")
        self.assertEqual(perm_syn["status"], "APPROVED")

        # Both authorized sources return structured listings
        listings_hb = housing_board.fetch_listings()
        listings_syn = syndicate.fetch_listings()

        self.assertGreater(len(listings_hb), 0)
        self.assertGreater(len(listings_syn), 0)

        for l in listings_hb + listings_syn:
            self.assertIn("title", l)
            self.assertIn("financials", l)
            self.assertIn("location", l)
            self.assertIn("state", l["location"])
            self.assertIn(l["location"]["state"], [
                "Delhi", "Delhi (NCT)", "Punjab", "Haryana", "Himachal Pradesh", "Jammu & Kashmir"
            ])


if __name__ == "__main__":
    unittest.main()
