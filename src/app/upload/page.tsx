"use client"

import { useState, useCallback } from "react"
import { useDropzone } from "react-dropzone"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { uploadExcelFile } from "@/app/actions/upload"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { UploadCloud, FileSpreadsheet, Loader2, CheckCircle } from "lucide-react"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [mode, setMode] = useState<"replace" | "append">("append")
  const [isUploading, setIsUploading] = useState(false)

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      setFile(acceptedFiles[0])
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"]
    },
    maxFiles: 1
  })

  const handleUpload = async () => {
    if (!file) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    try {
      // In a real app we would use server actions without formData if we want typed rpc,
      // but FormData is standard for file uploads via Server Actions.
      const res = await uploadExcelFile(formData, mode)
      
      if (res.success) {
        toast.success("Upload complete", { description: res.message })
        setFile(null)
      } else {
        toast.error("Upload failed", { description: res.error })
      }
    } catch (e: any) {
      toast.error("Upload failed", { description: e.message || "An unexpected error occurred" })
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold tracking-tight mb-8">Data Upload</h1>

      <Card>
        <CardHeader>
          <CardTitle>Upload Excel File</CardTitle>
          <CardDescription>
            Upload your case data in Excel (.xlsx) format. Ensure columns match the system requirements.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label>Import Mode</Label>
            <RadioGroup defaultValue="append" onValueChange={(val) => setMode(val as any)} className="flex items-center gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="append" id="r1" />
                <Label htmlFor="r1" className="font-normal cursor-pointer">Append (Add to existing records)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="replace" id="r2" />
                <Label htmlFor="r2" className="text-red-600 font-normal cursor-pointer">Replace (Delete existing, insert new)</Label>
              </div>
            </RadioGroup>
          </div>

          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-lg p-12 text-center transition-colors cursor-pointer ${
              isDragActive ? "border-blue-500 bg-blue-50/50" : "border-slate-300 hover:bg-slate-50"
            }`}
          >
            <input {...getInputProps()} />
            {file ? (
              <div className="flex flex-col items-center gap-2">
                <FileSpreadsheet className="h-10 w-10 text-emerald-500" />
                <p className="font-medium">{file.name}</p>
                <p className="text-sm text-slate-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                <button
                  type="button"
                  className="mt-2 text-sm text-blue-600 hover:underline"
                  onClick={(e) => {
                    e.stopPropagation()
                    setFile(null)
                  }}
                >
                  Remove file
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-slate-500">
                <UploadCloud className="h-10 w-10 text-slate-400" />
                <p className="font-medium text-slate-700">Drag & drop your .xlsx file here</p>
                <p className="text-sm">or click to browse from your computer</p>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-4 mt-6">
            <Button
              variant="outline"
              onClick={() => setFile(null)}
              disabled={!file || isUploading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!file || isUploading}
              className="w-32"
            >
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                "Upload Data"
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <div className="mt-8 bg-blue-50 rounded-lg p-6 border border-blue-100">
        <h3 className="font-semibold text-blue-800 flex items-center gap-2 mb-2">
          <CheckCircle className="h-5 w-5" />
          Import Guidelines
        </h3>
        <ul className="list-disc list-inside text-sm text-blue-800/80 space-y-1 ml-1">
          <li>Only valid Excel (.xlsx) files are supported.</li>
          <li>Ensure dates format correctly in your excel file before uploading.</li>
          <li>For optimal performance, files larger than 10MB will be processed in chunks.</li>
          <li>Ensure there are headers matching system fields or similar aliases (like "FIR No").</li>
        </ul>
      </div>
    </div>
  )
}
