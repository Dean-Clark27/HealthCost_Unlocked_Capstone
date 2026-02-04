#!/usr/bin/env python3
# convertXLSX.py
#
# Read codes.xlsx and output codes_min.csv with only HCPCS + DESCRIPTION

import sys
import pandas as pd

def main():
    if len(sys.argv) < 2:
        print("Usage: python convertXLSX.py <input.xlsx> [output.csv]")
        sys.exit(1)

    xlsx_path = sys.argv[1]
    csv_path = sys.argv[2] if len(sys.argv) > 2 else "codes_min.csv"

    # Always read the first sheet, all cells as strings (preserve leading zeros)
    df = pd.read_excel(xlsx_path, sheet_name=0, dtype=str)

    # Try to find HCPCS and DESCRIPTION by name (case-insensitive)
    lower_cols = {c.lower(): c for c in df.columns}
    if "hcpcs" in lower_cols and "description" in lower_cols:
        df_out = df[[lower_cols["hcpcs"], lower_cols["description"]]].copy()
        df_out.columns = ["HCPCS", "DESCRIPTION"]
    else:
        # Fallback: assume first column is HCPCS, third column is DESCRIPTION
        df_out = df.iloc[:, [0, 2]].copy()
        df_out.columns = ["HCPCS", "DESCRIPTION"]

    # Drop rows that are completely empty
    df_out = df_out.dropna(how="all")

    # Save to CSV
    df_out.to_csv(csv_path, index=False, encoding="utf-8", lineterminator="\n")
    print(f"✔ Wrote {csv_path} with {len(df_out)} rows")

if __name__ == "__main__":
    main()



