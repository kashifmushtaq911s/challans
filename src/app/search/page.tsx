"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getFilterOptions, searchCases, searchFirNumbers } from "@/app/actions/search"
import { Loader2, Search as SearchIcon } from "lucide-react"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

export default function SmartSearchPage() {
  const [pStations, setPStations] = useState<string[]>([])
  const [years, setYears] = useState<string[]>([])
  
  const [selectedPs, setSelectedPs] = useState("all")
  const [selectedYear, setSelectedYear] = useState("all")
  const [selectedFir, setSelectedFir] = useState("")

  const [firOptions, setFirOptions] = useState<string[]>([])
  const [firSearchStr, setFirSearchStr] = useState("")
  const [firPopoverOpen, setFirPopoverOpen] = useState(false)

  const [results, setResults] = useState<any[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)

  // Initial load
  useEffect(() => {
    getFilterOptions().then((opts) => {
      setPStations(opts.policeStations)
      setYears(opts.years)
    })
  }, [])

  // Auto-search FIRs
  useEffect(() => {
    if (firSearchStr.length >= 2) {
      searchFirNumbers(firSearchStr).then(setFirOptions)
    } else {
      setFirOptions([])
    }
  }, [firSearchStr])

  const handleSearch = async () => {
    setIsSearching(true)
    try {
      const data = await searchCases(selectedFir, selectedPs, selectedYear)
      setResults(data)
      setModalOpen(true)
    } finally {
      setIsSearching(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Smart Search</h1>
        <p className="text-muted-foreground mt-1 text-sm">Quickly locate detailed case records</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Parameters</CardTitle>
          <CardDescription>Use the dropdowns to find specific cases</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="space-y-2 flex flex-col pt-1">
              <Label>FIR Number (Searchable)</Label>
              <Popover open={firPopoverOpen} onOpenChange={setFirPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    role="combobox"
                    className={cn(
                      "w-full justify-between font-normal",
                      !selectedFir && "text-muted-foreground"
                    )}
                  >
                    {selectedFir || "Select or type FIR No..."}
                    <SearchIcon className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0" align="start">
                  <Command>
                    <CommandInput 
                      placeholder="Type FIR Number..." 
                      value={firSearchStr}
                      onValueChange={setFirSearchStr}
                    />
                    <CommandList>
                      <CommandEmpty>No FIR found.</CommandEmpty>
                      <CommandGroup>
                        {firOptions.map((fir) => (
                          <CommandItem
                            key={fir}
                            value={fir}
                            onSelect={(currentValue) => {
                              setSelectedFir(currentValue)
                              setFirPopoverOpen(false)
                            }}
                          >
                            {fir}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Police Station</Label>
              <Select value={selectedPs} onValueChange={setSelectedPs}>
                <SelectTrigger>
                  <SelectValue placeholder="All Stations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Stations</SelectItem>
                  {pStations.map(ps => (
                    <SelectItem key={ps} value={ps}>{ps}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>FIR Year</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {years.map(yr => (
                    <SelectItem key={yr} value={yr}>{yr}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

          </div>

          <div className="flex justify-end pt-4">
            <Button
              className="bg-slate-900 w-full sm:w-auto"
              onClick={handleSearch}
              disabled={isSearching}
            >
              {isSearching ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <SearchIcon className="mr-2 h-4 w-4" />}
              Search Records
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-6xl max-h-[80vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Search Results ({results.length})</DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto mt-4 border rounded-md">
            <Table>
              <TableHeader className="bg-slate-50 sticky top-0 shadow-sm">
                <TableRow>
                  <TableHead>FIR No</TableHead>
                  <TableHead>Year</TableHead>
                  <TableHead>Police Station</TableHead>
                  <TableHead>Accused</TableHead>
                  <TableHead>IO Name</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {results.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell className="font-semibold text-blue-600">{r.firNo}</TableCell>
                    <TableCell>{new Date(r.firDate).getFullYear()}</TableCell>
                    <TableCell>{r.pstationName}</TableCell>
                    <TableCell>{r.accusedNameFir || r.accusedNameChallan || "-"}</TableCell>
                    <TableCell>{r.invesOfc || "-"}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 rounded-full bg-slate-100 text-xs font-medium">
                        {r.reportSubmission || r.remarks || "Processing"}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
                {results.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center h-24 text-muted-foreground">
                      No matching records found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
