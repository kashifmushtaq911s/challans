"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useRouter, useSearchParams } from "next/navigation"
import { X } from "lucide-react"
import { useState } from "react"

export function DataTableToolbar() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const defaultSearch = searchParams.get("search") ?? ""
  const defaultFirNo = searchParams.get("firNo") ?? ""
  
  const [search, setSearch] = useState(defaultSearch)
  const [firNo, setFirNo] = useState(defaultFirNo)

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString())
    if (search) params.set("search", search)
    else params.delete("search")
    
    if (firNo) params.set("firNo", firNo)
    else params.delete("firNo")

    params.set("page", "1") // reset page on filter
    router.push(`?${params.toString()}`)
  }

  const resetFilters = () => {
    setSearch("")
    setFirNo("")
    router.push("?")
  }

  const hasFilters = search || firNo

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        placeholder="Filter by Accused or IO Name..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="h-8 w-[250px]"
        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
      />
      <Input
        placeholder="Filter by FIR No..."
        value={firNo}
        onChange={(e) => setFirNo(e.target.value)}
        className="h-8 w-[150px]"
        onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
      />
      <Button variant="secondary" size="sm" onClick={applyFilters}>
        Apply
      </Button>
      {hasFilters && (
        <Button
          variant="ghost"
          onClick={resetFilters}
          className="h-8 px-2 lg:px-3 text-red-500"
        >
          Reset
          <X className="ml-2 h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
