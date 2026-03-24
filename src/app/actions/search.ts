"use server"

import prisma from "@/lib/prisma"

export async function getFilterOptions() {
  const pStations = await prisma.case.findMany({
    select: { pstationName: true },
    distinct: ['pstationName'],
  })
  
  // Raw query for distinct years can be more efficient, but since Prisma doesn't support grouping by year out of the box easily, we read distinct firDates and extract
  const dates = await prisma.case.findMany({
    select: { firDate: true },
    distinct: ['firDate'],
    where: { firDate: { not: null } }
  })

  const yearsSet = new Set<string>()
  dates.forEach(c => {
    if (c.firDate) yearsSet.add(c.firDate.getFullYear().toString())
  })
  
  return {
    policeStations: pStations.map((s) => s.pstationName || "").filter(Boolean).sort(),
    years: Array.from(yearsSet).sort((a,b) => Number(b) - Number(a))
  }
}

export async function searchFirNumbers(query: string) {
  if (!query) return []
  const res = await prisma.case.findMany({
    where: { firNo: { contains: query, mode: "insensitive" } },
    select: { firNo: true },
    distinct: ["firNo"],
    take: 50
  })
  return res.map(r => r.firNo || "").filter(Boolean)
}

export async function searchCases(firNo: string, pstation: string, year: string) {
  const where: any = {}
  
  if (firNo) {
    where.firNo = firNo
  }
  if (pstation && pstation !== "all") {
    where.pstationName = pstation
  }
  if (year && year !== "all") {
    where.firDate = {
      gte: new Date(`${year}-01-01`),
      lte: new Date(`${year}-12-31T23:59:59.999Z`)
    }
  }

  const results = await prisma.case.findMany({
    where,
    take: 100,
    orderBy: { firDate: 'desc' }
  })

  return results
}
