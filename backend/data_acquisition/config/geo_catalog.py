"""
Geographic Catalog for Northern India Target Regions:
- Jammu & Kashmir
- Punjab
- Haryana
- Delhi
- Himachal Pradesh
"""

TARGET_GEO_CATALOG = {
    "Delhi": {
        "state_name": "Delhi (NCT)",
        "state_code": "DL",
        "districts": [
            "Central Delhi", "New Delhi", "North Delhi", "South Delhi", "South West Delhi",
            "West Delhi", "East Delhi", "North East Delhi", "North West Delhi", "Shahdara"
        ],
        "key_markets": [
            {"city": "South Delhi", "locality": "Hauz Khas", "pin": "110016", "lat": 28.5494, "lng": 77.2001},
            {"city": "South Delhi", "locality": "Greater Kailash", "pin": "110048", "lat": 28.5482, "lng": 77.2426},
            {"city": "South Delhi", "locality": "Saket", "pin": "110017", "lat": 28.5245, "lng": 77.2066},
            {"city": "South Delhi", "locality": "Vasant Kunj", "pin": "110070", "lat": 28.5284, "lng": 77.1541},
            {"city": "New Delhi", "locality": "Connaught Place", "pin": "110001", "lat": 28.6315, "lng": 77.2167},
            {"city": "New Delhi", "locality": "Chanakyapuri", "pin": "110021", "lat": 28.5983, "lng": 77.1895},
            {"city": "Dwarka", "locality": "Dwarka Sector 10", "pin": "110075", "lat": 28.5815, "lng": 77.0573},
            {"city": "Dwarka", "locality": "Dwarka Sector 6", "pin": "110075", "lat": 28.5921, "lng": 77.0678},
            {"city": "North Delhi", "locality": "Civil Lines", "pin": "110054", "lat": 28.6784, "lng": 77.2249},
            {"city": "North Delhi", "locality": "Model Town", "pin": "110009", "lat": 28.7027, "lng": 77.1932},
        ]
    },
    "Punjab": {
        "state_name": "Punjab",
        "state_code": "PB",
        "districts": [
            "SAS Nagar (Mohali)", "Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda",
            "Hoshiarpur", "Gurdaspur", "Firozpur", "Kapurthala", "Pathankot", "Rupnagar", "Sangrur"
        ],
        "key_markets": [
            {"city": "Mohali (SAS Nagar)", "locality": "Sector 70", "pin": "160071", "lat": 30.7029, "lng": 76.7083},
            {"city": "Mohali (SAS Nagar)", "locality": "Phase 7", "pin": "160062", "lat": 30.7134, "lng": 76.7179},
            {"city": "Mohali (SAS Nagar)", "locality": "Sector 68", "pin": "160062", "lat": 30.7180, "lng": 76.7290},
            {"city": "Mohali (SAS Nagar)", "locality": "Aerocity", "pin": "140306", "lat": 30.6450, "lng": 76.7720},
            {"city": "Ludhiana", "locality": "Model Town", "pin": "141002", "lat": 30.8924, "lng": 75.8341},
            {"city": "Ludhiana", "locality": "Sarabha Nagar", "pin": "141001", "lat": 30.8872, "lng": 75.8115},
            {"city": "Amritsar", "locality": "Ranjit Avenue", "pin": "143001", "lat": 31.6542, "lng": 74.8621},
            {"city": "Jalandhar", "locality": "Model Town", "pin": "144003", "lat": 31.3094, "lng": 75.5789},
            {"city": "Patiala", "locality": "Model Town", "pin": "147001", "lat": 30.3412, "lng": 76.3824},
        ]
    },
    "Haryana": {
        "state_name": "Haryana",
        "state_code": "HR",
        "districts": [
            "Gurugram", "Faridabad", "Panchkula", "Karnal", "Panipat", "Ambala", "Sonipat",
            "Rohtak", "Hisar", "Yamunanagar", "Kurukshetra", "Jhajjar", "Rewari"
        ],
        "key_markets": [
            {"city": "Gurugram", "locality": "Golf Course Road", "pin": "122002", "lat": 28.4595, "lng": 77.0988},
            {"city": "Gurugram", "locality": "Cyber City", "pin": "122002", "lat": 28.4952, "lng": 77.0894},
            {"city": "Gurugram", "locality": "Sohna Road", "pin": "122018", "lat": 28.4089, "lng": 77.0421},
            {"city": "Gurugram", "locality": "Sector 56", "pin": "122011", "lat": 28.4285, "lng": 77.1002},
            {"city": "Faridabad", "locality": "Sector 14", "pin": "121007", "lat": 28.4082, "lng": 77.3195},
            {"city": "Faridabad", "locality": "Green Field Colony", "pin": "121010", "lat": 28.4612, "lng": 77.2912},
            {"city": "Panchkula", "locality": "Sector 6", "pin": "134109", "lat": 30.6942, "lng": 76.8521},
            {"city": "Karnal", "locality": "Model Town", "pin": "132001", "lat": 29.6854, "lng": 76.9902},
            {"city": "Panipat", "locality": "Model Town", "pin": "132103", "lat": 29.3909, "lng": 76.9635},
        ]
    },
    "Himachal Pradesh": {
        "state_name": "Himachal Pradesh",
        "state_code": "HP",
        "districts": [
            "Shimla", "Kangra", "Kullu", "Solan", "Mandi", "Sirmaur", "Chamba", "Hamirpur", "Una", "Bilaspur"
        ],
        "key_markets": [
            {"city": "Shimla", "locality": "Chotta Shimla", "pin": "171002", "lat": 31.0924, "lng": 77.1852},
            {"city": "Shimla", "locality": "Sanjauli", "pin": "171006", "lat": 31.1042, "lng": 77.2014},
            {"city": "Shimla", "locality": "New Shimla", "pin": "171009", "lat": 31.0745, "lng": 77.1652},
            {"city": "Solan", "locality": "Chambaghat", "pin": "173213", "lat": 30.9234, "lng": 77.1124},
            {"city": "Dharamshala", "locality": "McLeod Ganj", "pin": "176219", "lat": 32.2426, "lng": 76.3213},
            {"city": "Kullu / Manali", "locality": "Old Manali", "pin": "175131", "lat": 32.2532, "lng": 77.1789},
        ]
    },
    "Jammu & Kashmir": {
        "state_name": "Jammu & Kashmir",
        "state_code": "JK",
        "districts": [
            "Srinagar", "Jammu", "Anantnag", "Baramulla", "Budgam", "Pulwama", "Kupwara",
            "Udhampur", "Kathua", "Rajouri", "Samba", "Reasi"
        ],
        "key_markets": [
            {"city": "Srinagar", "locality": "Rajbagh", "pin": "190008", "lat": 34.0624, "lng": 74.8234},
            {"city": "Srinagar", "locality": "Hyderpora", "pin": "190014", "lat": 34.0321, "lng": 74.7932},
            {"city": "Srinagar", "locality": "Sanat Nagar", "pin": "190005", "lat": 34.0256, "lng": 74.8054},
            {"city": "Jammu", "locality": "Gandhi Nagar", "pin": "180004", "lat": 32.7053, "lng": 74.8683},
            {"city": "Jammu", "locality": "Channi Himmat", "pin": "180015", "lat": 32.6845, "lng": 74.8872},
            {"city": "Jammu", "locality": "Bahu Plaza", "pin": "180012", "lat": 32.7012, "lng": 74.8719},
            {"city": "Anantnag", "locality": "KP Road", "pin": "192101", "lat": 33.7312, "lng": 75.1524},
        ]
    }
}

