import { Suspense } from "react"
import prisma from "@/lib/prisma"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Card, CardContent } from "@/components/ui/card"
import { DataTableToolbar } from "./toolbar"
import { DataTablePagination } from "./pagination"

export default async function DataTablePage({
  searchParams
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const params = await searchParams;
  
  const page = typeof params.page === 'string' ? parseInt(params.page) : 1
  const pageSize = typeof params.pageSize === 'string' ? parseInt(params.pageSize) : 10
  
  const firNo = typeof params.firNo === 'string' ? params.firNo : undefined
  const pstationName = typeof params.pstationName === 'string' ? params.pstationName : undefined
  const courtName = typeof params.courtName === 'string' ? params.courtName : undefined
  const search = typeof params.search === 'string' ? params.search : undefined

  // Define prisma where clause
  const where: any = {}
  
  if (firNo) {
    where.firNo = { contains: firNo, mode: 'insensitive' }
  }
  if (pstationName) {
    where.pstationName = { contains: pstationName, mode: 'insensitive' }
  }
  if (courtName) {
    where.courtName = { contains: courtName, mode: 'insensitive' }
  }
  if (search) {
    where.OR = [
      { accusedNameFir: { contains: search, mode: 'insensitive' } },
      { accusedNameChallan: { contains: search, mode: 'insensitive' } },
      { invesOfc: { contains: search, mode: 'insensitive' } },
    ]
  }

  const [data, totalCount] = await Promise.all([
    prisma.case.findMany({
      where,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { id: 'desc' }
    }),
    prisma.case.count({ where })
  ])

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Data Table</h1>
        <p className="text-muted-foreground mt-1 text-sm">Server-side paginated case records</p>
      </div>

      <Card className="flex-1 overflow-hidden flex flex-col">
        <div className="p-4 border-b">
          <DataTableToolbar />
        </div>
        <CardContent className="flex-1 p-0 overflow-y-auto">
          <Table>
            <TableHeader className="bg-slate-50 sticky top-0 shadow-sm z-10">
              <TableRow>
                <TableHead>FIR No</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Police Station</TableHead>
                <TableHead>Accused Name</TableHead>
                <TableHead>IO Name</TableHead>
                <TableHead>Court Name</TableHead>
                <TableHead>Status / Remarks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.firNo || '-'}</TableCell>
                  <TableCell>{row.firDate ? row.firDate.toLocaleDateString() : '-'}</TableCell>
                  <TableCell>{row.pstationName || '-'}</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span>{row.accusedNameFir || row.accusedNameChallan || '-'}</span>
                    </div>
                  </TableCell>
                  <TableCell>{row.invesOfc || '-'}</TableCell>
                  <TableCell>{row.courtName || '-'}</TableCell>
                  <TableCell className="max-w-[200px] truncate" title={row.reportSubmission || row.remarks || ''}>
                    {row.reportSubmission || row.remarks || 'Pending'}
                  </TableCell>
                </TableRow>
              ))}
              {data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center">
                    No results found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <div className="p-4 border-t bg-slate-50">
          <DataTablePagination page={page} pageSize={pageSize} totalCount={totalCount} />
        </div>
      </Card>
    </div>
  )
}
