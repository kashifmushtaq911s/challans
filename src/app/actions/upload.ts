"use server"

import prisma from "@/lib/prisma"
import * as xlsx from "xlsx"

export async function uploadExcelFile(formData: FormData, mode: "replace" | "append") {
  try {
    const file = formData.get("file") as File
    if (!file) {
      return { success: false, error: "No file provided" }
    }
    
    // Read the array buffer from the file
    const buffer = await file.arrayBuffer()
    
    // Parse using xlsx
    const workbook = xlsx.read(buffer, { type: "buffer", cellDates: true })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    
    // Convert to JSON
    const data = xlsx.utils.sheet_to_json<any>(worksheet)
    if (!data.length) {
      return { success: false, error: "The uploaded file is empty" }
    }

    if (mode === "replace") {
      // Clear existing records
      await prisma.case.deleteMany()
    }

    // Map rows to schema
    const formattedData = data.map((row) => {
      // Helper function to safely parse dates
      const parseDate = (val: any) => {
        if (!val) return null;
        if (val instanceof Date) return val;
        try {
          const parsed = new Date(val);
          return isNaN(parsed.getTime()) ? null : parsed;
        } catch {
          return null;
        }
      }

      return {
        diaryNo: String(row.diaryNo || row["Diary No"] || row["Diary No."] || ""),
        firNo: String(row.firNo || row["FIR No"] || row["FIR No."] || ""),
        firDate: parseDate(row.firDate || row["FIR Date"]),
        offences: String(row.offences || row["Offences"] || ""),
        accusedNameFir: String(row.accusedNameFir || row["Accused Name (FIR)"] || ""),
        accusedNameChallan: String(row.accusedNameChallan || row["Accused Name (Challan)"] || ""),
        pstationName: String(row.pstationName || row["Police Station"] || row["PS"] || ""),
        challanDueDate: parseDate(row.challanDueDate || row["Challan Due Date"]),
        csdateIo: parseDate(row.csdateIo || row["CS Date IO"]),
        csdatePros: parseDate(row.csdatePros || row["CS Date Pros"]),
        forwardBy: String(row.forwardBy || row["Forwarded By"] || ""),
        invesOfc: String(row.invesOfc || row["IO Name"] || row["Investigating Officer"] || ""),
        reportSubmission: String(row.reportSubmission || row["Report Submission"] || ""),
        courtAssignDate: parseDate(row.courtAssignDate || row["Court Assign Date"]),
        courtName: String(row.courtName || row["Court Name"] || ""),
        remarks: String(row.remarks || row["Remarks"] || ""),
        detail: String(row.detail || row["Detail"] || ""),
        challanLink: String(row.challanLink || row["Challan Link"] || ""),
        dateOfArrest: parseDate(row.dateOfArrest || row["Date of Arrest"]),
        entryDate: parseDate(row.entryDate || row["Entry Date"]) || new Date(),
      }
    })

    // Batch insert using createMany
    // Split into chunks of 5000 records to avoid hitting Prisma limits
    const chunkSize = 5000;
    let insertedRows = 0;
    
    for (let i = 0; i < formattedData.length; i += chunkSize) {
      const chunk = formattedData.slice(i, i + chunkSize);
      const result = await prisma.case.createMany({
        data: chunk,
        skipDuplicates: true // Optional: depending on the unique constraints, we don't have unique here
      });
      insertedRows += result.count;
    }

    return { 
      success: true, 
      message: `Successfully processed ${insertedRows} records.` 
    }
  } catch (error: any) {
    console.error("Upload error:", error)
    return { success: false, error: error?.message || "Something went wrong during upload" }
  }
}
