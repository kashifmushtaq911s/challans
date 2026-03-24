"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { DownloadCloud, FileText, Loader2 } from "lucide-react"

const AVAILABLE_COLUMNS = [
  { id: "firNo", label: "FIR No" },
  { id: "firDate", label: "FIR Date" },
  { id: "pstationName", label: "Police Station" },
  { id: "courtName", label: "Court Name" },
  { id: "accusedNameFir", label: "Accused Name" },
  { id: "invesOfc", label: "IO Name" },
  { id: "challanDueDate", label: "Challan Due" },
  { id: "reportSubmission", label: "Report Status" },
]

export default function ReportsPage() {
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [pstation, setPstation] = useState("")
  const [court, setCourt] = useState("")
  const [selectedCols, setSelectedCols] = useState<string[]>(["firNo", "firDate", "pstationName"])
  const [isLoading, setIsLoading] = useState(false)

  const handleDownload = async (format: "excel" | "pdf") => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (startDate) params.set("start", startDate)
      if (endDate) params.set("end", endDate)
      if (pstation) params.set("pstation", pstation)
      if (court) params.set("court", court)
      params.set("format", format)
      params.set("cols", selectedCols.join(","))

      const url = `/api/reports?${params.toString()}`
      
      // We trigger download by creating a temporary anchor tag for the browser API
      const link = document.createElement("a")
      link.href = url
      link.setAttribute("download", `report.${format === "excel" ? "xlsx" : "pdf"}`)
      document.body.appendChild(link)
      link.click()
      link.parentNode?.removeChild(link)

    } finally {
      // Small timeout to show loading effect
      setTimeout(() => setIsLoading(false), 1000)
    }
  }

  const toggleColumn = (id: string) => {
    setSelectedCols(prev => 
      prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Report Generator</h1>
        <p className="text-muted-foreground mt-1 text-sm">Advanced filtering and data export</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Filters</CardTitle>
              <CardDescription>Narrow down the records for your report</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Start Date (FIR)</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>End Date (FIR)</Label>
                  <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Police Station</Label>
                  <Input 
                    placeholder="Enter station name..." 
                    value={pstation}
                    onChange={(e) => setPstation(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Court Name</Label>
                  <Input 
                    placeholder="Enter court name..." 
                    value={court}
                    onChange={(e) => setCourt(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Columns to Export</CardTitle>
              <CardDescription>Select which fields should appear in the generated file</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {AVAILABLE_COLUMNS.map(col => (
                  <div key={col.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`col-${col.id}`} 
                      checked={selectedCols.includes(col.id)}
                      onCheckedChange={() => toggleColumn(col.id)}
                    />
                    <label 
                      htmlFor={`col-${col.id}`}
                      className="text-sm font-medium leading-none cursor-pointer"
                    >
                      {col.label}
                    </label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-1 space-y-6">
          <Card className="bg-slate-50 border-blue-100">
            <CardHeader>
              <CardTitle>Export Options</CardTitle>
              <CardDescription>Generate the file</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 flex flex-col">
              <Button 
                className="w-full bg-emerald-600 hover:bg-emerald-700 h-14 text-sm font-semibold shadow-md"
                onClick={() => handleDownload("excel")}
                disabled={isLoading || selectedCols.length === 0}
              >
                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <DownloadCloud className="mr-2 h-5 w-5" />}
                Generate Excel (.xlsx)
              </Button>
              <Button 
                variant="outline"
                className="w-full h-14 text-sm font-semibold text-rose-600 hover:bg-rose-50 hover:text-rose-700 border-rose-200"
                onClick={() => handleDownload("pdf")}
                disabled={isLoading || selectedCols.length === 0}
              >
                {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <FileText className="mr-2 h-5 w-5" />}
                Generate PDF Report
              </Button>
              
              {selectedCols.length === 0 && (
                <p className="text-xs text-red-500 text-center mt-2">
                  Please select at least one column to export.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
