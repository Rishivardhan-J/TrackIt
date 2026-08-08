import * as React from "react";
import { useNavigate, Link } from "react-router-dom";
import Papa from "papaparse";
import { bulkImportOpportunities } from "../../lib/dataService";
import type { Opportunity } from "../../types";
import { FileDropzone } from "../../components/ui/FileDropzone";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Checkbox } from "../../components/ui/Checkbox";
import { Badge } from "../../components/ui/Badge";
import { IconArrowLeft, IconAlertCircle, IconCheck, IconFileSpreadsheet } from "@tabler/icons-react";
import { cn } from "../../lib/utils";

interface ParsedRow {
  data: any;
  errors: string[];
  isValid: boolean;
  selected: boolean;
}

export function ImportCSV() {
  const navigate = useNavigate();
  const [file, setFile] = React.useState<File | null>(null);
  const [rows, setRows] = React.useState<ParsedRow[]>([]);
  const [isImporting, setIsImporting] = React.useState(false);

  const handleFileSelect = (file: File) => {
    setFile(file);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = results.data.map((row: any) => {
          const errors: string[] = [];
          
          if (!row.title) errors.push("Missing title");
          if (!row.orgName) errors.push("Missing orgName");
          if (!row.type || !['internship', 'hackathon'].includes(row.type.toLowerCase())) errors.push("Invalid type (internship/hackathon)");
          if (!row.deadline || isNaN(new Date(row.deadline).getTime())) errors.push("Invalid deadline format");
          
          return {
            data: row,
            errors,
            isValid: errors.length === 0,
            selected: errors.length === 0
          };
        });
        setRows(parsed);
      }
    });
  };

  const toggleRow = (index: number) => {
    setRows(prev => prev.map((r, i) => i === index ? { ...r, selected: !r.selected } : r));
  };

  const handleImport = async () => {
    const selectedRows = rows.filter(r => r.selected && r.isValid);
    if (selectedRows.length === 0) return;

    setIsImporting(true);
    
    // Map to Opportunity format
    const opportunitiesToImport = selectedRows.map(r => {
      const d = r.data;
      return {
        title: d.title,
        orgName: d.orgName,
        type: d.type.toLowerCase() as 'internship' | 'hackathon',
        description: d.description || '',
        eligibility: d.eligibility || '',
        location: { type: (d.locationType?.toLowerCase() || 'remote') as any, city: d.city },
        compensation: { type: (d.compensationType?.toLowerCase() || 'paid') as any, amount: d.compensationAmount },
        deadline: new Date(d.deadline).toISOString(),
        tags: d.tags ? d.tags.split(',').map((t: string) => t.trim()) : [],
        link: d.link || '',
        duration: d.duration,
        teamSize: d.teamSize
      } as Omit<Opportunity, 'id' | 'postedAt' | 'trackCount' | 'viewCount' | 'verified'>;
    });

    await bulkImportOpportunities(opportunitiesToImport);
    
    // Redirect to manage listings filtered by draft
    navigate('/admin/manage'); // Assuming manage has a way to filter, or we just go there
  };

  const generateTemplate = () => {
    const template = "title,orgName,type,deadline,locationType,city,compensationType,compensationAmount,description,eligibility,tags,link,duration,teamSize\n" +
                     "SDE Intern,TechCorp,internship,2025-05-01,remote,,paid,₹40000,Great opportunity.,Open to all,\"SDE, Web3\",https://example.com,8 weeks,\n" +
                     "AI Hack,UniX,hackathon,2024-11-20,onsite,Delhi,paid,$5000,Build AI.,Students,\"ML, AI\",https://example.com,,1-4";
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'trackit_import_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedCount = rows.filter(r => r.selected).length;

  return (
    <div className="flex flex-col gap-6 max-w-[1200px] mx-auto h-full pb-24">
      <Link to="/admin/manage" className="inline-flex items-center gap-2 text-[13px] text-text-secondary hover:text-text-primary transition-colors w-fit">
        <IconArrowLeft className="w-4 h-4" /> Back to Listings
      </Link>

      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-text-primary">Import CSV</h1>
          <p className="text-[14px] text-text-secondary mt-1">Bulk create opportunities via CSV upload. Imported items will be saved as Drafts.</p>
        </div>
        <Button variant="secondary" onClick={generateTemplate} className="gap-2 text-[12px]">
          <IconFileSpreadsheet className="w-4 h-4" /> Download Template
        </Button>
      </div>

      {!file ? (
        <FileDropzone onFileSelect={handleFileSelect} accept=".csv" className="mt-4" />
      ) : (
        <div className="flex flex-col gap-6 mt-4 animate-in fade-in">
          <div className="flex items-center justify-between p-4 bg-surface-2 rounded-card border border-border">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-accent">
                <IconFileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-[13px] text-text-primary">{file.name}</p>
                <p className="text-[12px] text-text-secondary">{rows.length} rows detected</p>
              </div>
            </div>
            <Button variant="secondary" size="sm" onClick={() => { setFile(null); setRows([]); }}>
              Change File
            </Button>
          </div>

          <Card className="p-0 overflow-hidden border-border bg-surface-1">
            <div className="p-4 border-b border-border bg-surface-2/50 flex justify-between items-center">
              <h3 className="font-medium text-[14px] text-text-primary">Preview & Validate</h3>
              <p className="text-[12px] text-text-secondary">{rows.filter(r => r.isValid).length} valid rows found</p>
            </div>
            <div className="overflow-x-auto max-h-[500px]">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead className="sticky top-0 z-10 bg-surface-2/90 backdrop-blur">
                  <tr className="border-b border-border text-[12px] uppercase tracking-wider text-text-secondary">
                    <th className="p-3 w-12 text-center">Import</th>
                    <th className="p-3 font-medium">Status</th>
                    <th className="p-3 font-medium">Title</th>
                    <th className="p-3 font-medium">Organization</th>
                    <th className="p-3 font-medium">Type</th>
                    <th className="p-3 font-medium">Deadline</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, i) => (
                    <tr key={i} className={cn("border-b border-border/50 transition-colors", row.selected ? "bg-accent/5" : "")}>
                      <td className="p-3 text-center align-middle">
                        <Checkbox 
                          checked={row.selected} 
                          onCheckedChange={() => toggleRow(i)} 
                          disabled={!row.isValid}
                        />
                      </td>
                      <td className="p-3">
                        {row.isValid ? (
                          <Badge variant="safe" className="gap-1 px-1.5"><IconCheck className="w-3 h-3" /> Valid</Badge>
                        ) : (
                          <div className="flex flex-col gap-1">
                            <Badge variant="danger" className="gap-1 px-1.5 w-fit"><IconAlertCircle className="w-3 h-3" /> Error</Badge>
                            <span className="text-[10px] text-danger max-w-[150px] leading-tight">{row.errors.join(', ')}</span>
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-text-primary">{row.data.title || '-'}</td>
                      <td className="p-3 text-text-secondary">{row.data.orgName || '-'}</td>
                      <td className="p-3 text-text-secondary capitalize">{row.data.type || '-'}</td>
                      <td className="p-3 text-text-secondary">{row.data.deadline || '-'}</td>
                    </tr>
                  ))}
                  {rows.length === 0 && (
                    <tr><td colSpan={6} className="p-8 text-center text-text-secondary">No rows found in file.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Sticky Bottom Bar */}
          <div className="fixed bottom-0 left-0 right-0 p-4 bg-surface-1/90 backdrop-blur-md border-t border-border flex justify-end z-50">
            <div className="flex gap-4 items-center w-full max-w-[1200px] mx-auto px-4 md:px-8">
              <p className="text-[13px] text-text-secondary flex-1">
                Selected {selectedCount} rows to import. They will be saved as Drafts.
              </p>
              <Button onClick={handleImport} disabled={isImporting || selectedCount === 0} className="px-8">
                {isImporting ? 'Importing...' : `Import ${selectedCount} Drafts`}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
