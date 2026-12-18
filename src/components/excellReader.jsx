import { useState, useRef } from "react";
import { FileSpreadsheet, X, Check } from "lucide-react";
import * as XLSX from "xlsx";

function ExcellReader({ onImport }) {
  const [data, setData] = useState([]);
  const [fileName, setFileName] = useState("");
  const inputRef = useRef(null);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const parsedData = XLSX.utils.sheet_to_json(sheet, { defval: "" });

      setData(parsedData);
      setFileName(file.name);
    } catch (error) {
      console.error("Erro ao ler Excel:", error);
      alert("Não foi possível ler o ficheiro.");
    } finally {
      e.target.value = "";
    }
  };

  function handleImport() {
    if (data.length === 0) return;
    onImport(data);
    setData([]);
    setFileName("");
  }

  function handleCancel() {
    setData([]);
    setFileName("");
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept=".xlsx,.xls"
        onChange={handleFileUpload}
        className="hidden"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
      >
        <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
        Importar Excel
      </button>

      {data.length > 0 && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Pré-visualização da Importação
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Ficheiro: <span className="font-medium text-slate-700">{fileName}</span> • {data.length} registos encontrados
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancel}
                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto rounded-xl border border-slate-200">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead className="sticky top-0 bg-slate-50">
                  <tr>
                    {Object.keys(data[0]).map((key) => (
                      <th
                        key={key}
                        className="whitespace-nowrap border-b border-slate-200 px-3 py-2.5 font-semibold text-slate-700"
                      >
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.map((row, index) => (
                    <tr key={index} className="hover:bg-slate-50/70">
                      {Object.keys(data[0]).map((key) => (
                        <td
                          key={key}
                          className="whitespace-nowrap px-3 py-2 text-slate-600"
                        >
                          {String(row[key] ?? "")}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-5 flex justify-end gap-2.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={handleCancel}
                className="h-10 rounded-xl bg-slate-100 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-200"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleImport}
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <Check className="h-4 w-4" />
                Confirmar importação ({data.length})
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default ExcellReader;
