import codes from "./codes.json" // Record<string, string>
import summaries from "./summaries.json" // Record<string, string>

export function getProcedureDescription(procedureCode: string): string {
  return codes[procedureCode.trim().toUpperCase()] ?? ""
}

export function getProcedureSummary(procedureCode: string): string {
  return summaries[procedureCode.trim().toUpperCase()] ?? "Summary not available"
}

/*

// Function to look up procedure descriptions from CSV data
export function getProcedureDescription(procedureCode: string): string {
  // This will be populated when CSV data is loaded
  // For now, return placeholder until CSV is populated
  return "not implemented yet"
}

// Function to load and parse CSV data (to be called when CSV is populated)
export function loadProcedureCodes(csvData: string): Map<string, string> {
  const lines = csvData.trim().split("\n")
  const procedureMap = new Map<string, string>()

  // Skip header row
  for (let i = 1; i < lines.length; i++) {
    const [hcpcs, description] = lines[i].split(",")
    if (hcpcs && description) {
      // Clean up the data and store in map
      procedureMap.set(hcpcs.trim().toUpperCase(), description.trim())
    }
  }

  return procedureMap
}
*/
