import { NextRequest, NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import ExcelJS from "exceljs"
import { PDFDocument, rgb, StandardFonts } from "pdf-lib"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    
    const format = searchParams.get("format") || "excel"
    const startDate = searchParams.get("start")
    const endDate = searchParams.get("end")
    const pstation = searchParams.get("pstation")
    const court = searchParams.get("court")
    const cols = searchParams.get("cols")?.split(",") || []

    const where: any = {}
    if (startDate || endDate) {
      where.firDate = {}
      if (startDate) where.firDate.gte = new Date(startDate)
      if (endDate) where.firDate.lte = new Date(endDate)
    }
    if (pstation) {
      where.pstationName = { contains: pstation, mode: "insensitive" }
    }
    if (court) {
      where.courtName = { contains: court, mode: "insensitive" }
    }

    const data = await prisma.case.findMany({
      where,
      orderBy: { firDate: "desc" },
      take: 5000 // Limit for performance on reports
    })

    if (format === "excel") {
      const workbook = new ExcelJS.Workbook()
      const worksheet = workbook.addWorksheet("Cases Report")
      
      if (cols.length > 0) {
        worksheet.columns = cols.map((col) => ({ header: col, key: col, width: 20 }))
      }

      data.forEach((row) => {
        const rowData: any = {}
        cols.forEach((col) => {
          let val = (row as any)[col]
          if (val instanceof Date) {
            val = val.toLocaleDateString()
          }
          rowData[col] = val || "-"
        })
        worksheet.addRow(rowData)
      })

      const buffer = await workbook.xlsx.writeBuffer()
      return new NextResponse(buffer as any, {
        headers: {
          "Content-Disposition": `attachment; filename="report.xlsx"`,
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        },
      })
    } else if (format === "pdf") {
      const pdfDoc = await PDFDocument.create()
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
      const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)
      
      let page = pdfDoc.addPage()
      const { width, height } = page.getSize()
      
      page.drawText("Case Management Report", { x: 50, y: height - 50, size: 20, font: boldFont })
      
      let y = height - 100
      const xOffsets = cols.map((_, i) => 50 + (i * ((width - 100) / cols.length))) // simple columns

      // Draw Headers
      cols.forEach((col, i) => {
        page.drawText(col.substring(0, 15), { x: xOffsets[i], y, size: 10, font: boldFont })
      })

      y -= 20
      
      data.forEach((row) => {
        if (y < 50) {
          page = pdfDoc.addPage()
          y = height - 50
        }
        cols.forEach((col, i) => {
          let val = (row as any)[col]
          if (val instanceof Date) val = val.toLocaleDateString()
          const text = String(val || "-").substring(0, 15)
          page.drawText(text, { x: xOffsets[i], y, size: 8, font })
        })
        y -= 15
      })

      const pdfBytes = await pdfDoc.save()
      return new NextResponse(pdfBytes as any, {
        headers: {
          "Content-Disposition": `attachment; filename="report.pdf"`,
          "Content-Type": "application/pdf",
        },
      })
    }

    return NextResponse.json({ error: "Invalid format" }, { status: 400 })

  } catch (error: any) {
    console.error("Report generation error", error)
    return NextResponse.json({ error: "Failed to generate report" }, { status: 500 })
  }
}
