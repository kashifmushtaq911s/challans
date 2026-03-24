import prisma from "@/lib/prisma"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { LayoutDashboard, FileText, CheckCircle2, Clock } from "lucide-react"

export default async function DashboardPage() {
  // Aggregate KPI Data
  let totalCases = 0;
  let latestCases = [];
  let totalFirs = 0;
  let completedCases = 0;
  let psDistribution: any = [];
  let courtDistribution: any = [];
  let dbError = false;

  try {
    totalCases = await prisma.case.count()
    latestCases = await prisma.case.findMany({ take: 5, orderBy: { firDate: 'desc' } })
    
    // Actually count distinct FIR numbers since multiple cases can share one FIR
    const distinctFirs = await prisma.case.groupBy({
      by: ['firNo'],
      _count: true
    })
    totalFirs = distinctFirs.length

    completedCases = await prisma.case.count({
      where: {
        reportSubmission: { not: '' }
      }
    })

    // Group by police station
    psDistribution = await prisma.case.groupBy({
      by: ['pstationName'],
      _count: { _all: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5
    })

    // Group by court
    courtDistribution = await prisma.case.groupBy({
      by: ['courtName'],
      _count: { _all: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5
    })
  } catch (error) {
    dbError = true;
    console.error("Database connection error:", error);
  }

  if (dbError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        </div>
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-700">Database Connection Required</CardTitle>
          </CardHeader>
          <CardContent className="text-red-600">
            <p>The application cannot connect to the database. Please configure your <strong>DATABASE_URL</strong> in the <code>.env</code> file with valid Supabase PostgreSQL credentials.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard Overview</h1>
        <p className="text-muted-foreground mt-1 text-sm">Case management analytics and quick insights</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Cases</CardTitle>
            <LayoutDashboard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCases.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              Registered in system
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Unique FIRs</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalFirs.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              Unique primary reports
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedCases.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1 text-emerald-600 font-medium">
              Challans Submitted
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Incomplete</CardTitle>
            <Clock className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{(totalCases - completedCases).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1 text-amber-600 font-medium">
              Pending process
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Top Police Stations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {psDistribution.map((ps: any) => (
                <div key={ps.pstationName || 'Unknown'} className="flex items-center">
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{ps.pstationName || 'N/A'}</p>
                    <p className="text-sm text-muted-foreground">
                      {ps._count._all} cases registered
                    </p>
                  </div>
                  <div className="ml-auto font-medium">
                    {totalCases ? ((ps._count._all / totalCases) * 100).toFixed(1) : 0}%
                  </div>
                </div>
              ))}
              {psDistribution.length === 0 && (
                <div className="text-sm text-muted-foreground text-center py-4">No data available</div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Top Courts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {courtDistribution.map((ct: any) => (
                <div key={ct.courtName || 'Unknown'} className="flex items-center">
                  <div className="ml-4 space-y-1">
                    <p className="text-sm font-medium leading-none">{ct.courtName || 'N/A'}</p>
                    <p className="text-sm text-muted-foreground">
                      {ct._count._all} cases assigned
                    </p>
                  </div>
                  <div className="ml-auto font-medium">
                    {totalCases ? ((ct._count._all / totalCases) * 100).toFixed(1) : 0}%
                  </div>
                </div>
              ))}
              {courtDistribution.length === 0 && (
                <div className="text-sm text-muted-foreground text-center py-4">No data available</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

    </div>
  )
}
