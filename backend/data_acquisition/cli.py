import sys
import argparse
import json
from pathlib import Path

# Add project root to path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent.parent))

from backend.data_acquisition.engine.synchronizer import Synchronizer
from backend.data_acquisition.engine.source_discovery import SourceDiscoveryEngine
from backend.data_acquisition.engine.db_bridge import DatabaseBridge

def main():
    parser = argparse.ArgumentParser(description="Griha Saathi — Automated Real Estate Data Acquisition Engine")
    subparsers = parser.add_subparsers(dest="command", help="Command to execute")

    # Command: inspect-sources
    subparsers.add_parser("inspect-sources", help="Inspect all 6 target sources for robots.txt & legal permissions")

    # Command: sync
    sync_parser = subparsers.add_parser("sync", help="Run synchronization pipeline")
    sync_parser.add_argument("--source", type=str, default="all", help="Source ID or 'all'")
    sync_parser.add_argument("--region", type=str, default=None, help="Target Region filter (e.g. 'Delhi', 'Punjab', 'Jammu & Kashmir')")

    # Command: stats
    subparsers.add_parser("stats", help="Display acquisition and geographic coverage statistics")

    # Command: discover
    discover_parser = subparsers.add_parser("discover", help="Discover structured feeds on target URL")
    discover_parser.add_argument("--url", type=str, required=True, help="Target URL to discover")

    args = parser.parse_args()

    if not args.command:
        parser.print_help()
        sys.exit(1)

    sync_engine = Synchronizer()
    db = DatabaseBridge()

    if args.command == "inspect-sources":
        print("\n=======================================================")
        print("GRIHA SAATHI — SOURCE PERMISSION & ROBOTS.TXT INSPECTOR")
        print("=======================================================\n")
        results = sync_engine.inspect_all_sources()
        for res in results:
            status_label = "[BLOCKED]" if res["status"] == "BLOCKED" else "[APPROVED]"
            print(f"Source: {res['name']} ({res['source_id']})")
            print(f"Status: {status_label}")
            if res.get("status_code"):
                print(f"HTTP Status: {res['status_code']}")
            if res.get("block_reason"):
                print(f"Reason: {res['block_reason']}")
            if res.get("limitations"):
                print("Limitations:")
                for lim in res["limitations"]:
                    print(f"  - {lim}")
            print("-" * 55)

    elif args.command == "sync":
        print("\n=======================================================")
        print("GRIHA SAATHI — AUTOMATED DATA ACQUISITION PIPELINE")
        print("=======================================================\n")
        
        sources_to_sync = []
        if args.source == "all":
            sources_to_sync = ["src-housing-board", "src-partner-feed"]
        else:
            sources_to_sync = [args.source]

        for s_id in sources_to_sync:
            print(f"Starting synchronization for: {s_id}...")
            try:
                res = sync_engine.sync_source(s_id, region_filter=args.region)
                print(f"Result for {s_id}: Status={res['status']}, Discovered={res.get('items_discovered', 0)}, Inserted={res.get('items_inserted', 0)}, Duplicates Flagged={res.get('duplicates_detected', 0)}")
            except Exception as e:
                print(f"Sync error for {s_id}: {e}")
            print("-" * 55)

        # Print updated stats
        stats = db.get_acquisition_stats()
        print("\nUpdated Catalog Statistics:")
        print(f"Total Active Listings: {stats['total_records']}")
        print(f"Regional Distribution: {json.dumps(stats['by_region'], indent=2)}")
        print(f"Top Cities: {json.dumps(stats['by_city'], indent=2)}")
        print(f"Availability Statuses: {json.dumps(stats['by_availability'], indent=2)}")
        print(f"Pending Duplicate Candidates: {stats['pending_duplicates']}")

    elif args.command == "stats":
        stats = db.get_acquisition_stats()
        print("\n=======================================================")
        print("GRIHA SAATHI - DATA ACQUISITION & GEOGRAPHY REPORT")
        print("=======================================================\n")
        print(f"Total Active Properties: {stats['total_records']}")
        print("\nBy Region (State/UT):")
        for region, count in stats["by_region"].items():
            print(f"  * {region}: {count} properties")
        print("\nBy Top Cities:")
        for city, count in stats["by_city"].items():
            print(f"  * {city}: {count} properties")
        print("\nBy Ingestion Source:")
        for src, count in stats["by_source"].items():
            print(f"  * {src}: {count} properties")
        print("\nBy Real Availability Status:")
        for status, count in stats["by_availability"].items():
            print(f"  * {status}: {count} properties")
        print(f"\nDuplicates in Review Queue: {stats['pending_duplicates']}")

    elif args.command == "discover":
        print(f"Running automated discovery on {args.url}...")
        discovery = SourceDiscoveryEngine()
        res = discovery.inspect_url(args.url)
        print(json.dumps(res, indent=2))

if __name__ == "__main__":
    main()
