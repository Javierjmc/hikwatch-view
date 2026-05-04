"use client"
import { useState } from "react"

const userTimes = [
    { id: 1, date: "2024-03-20", checkIn: "08:00", checkOut: "17:00", total: "9h" },
    { id: 2, date: "2024-03-21", checkIn: "08:15", checkOut: "17:30", total: "9h 15m" },
    { id: 3, date: "2024-03-22", checkIn: "08:05", checkOut: "16:45", total: "8h 40m" },
    { id: 4, date: "2024-03-23", checkIn: "09:00", checkOut: "18:00", total: "9h" },
    { id: 5, date: "2024-03-24", checkIn: "08:30", checkOut: "17:30", total: "9h" },
]

export const CardTime = () => {
    const [searchTerm, setSearchTerm] = useState("");

    const filteredTimes = userTimes.filter((time) =>
        time.date.includes(searchTerm) || 
        time.total.toLowerCase().includes(searchTerm.toLowerCase())
    );
   
    return (
    <div className="mt-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
            <h2 className="text-xl font-bold text-blue-500 dark:text-blue-200">Tarjeta de tiempo</h2>
            
            <div className="relative w-full md:w-64">
                <input 
                    type="text" 
                    placeholder="Buscar por fecha o total..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-blue-100 dark:bg-blue-500/15 border border-blue-900 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-blue-500 transition-colors"
                />
            </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-blue-200 dark:border-blue-500/40 bg-white dark:bg-slate-100 dark:bg-slate-100 dark:bg-slate-900/80">
            <table className="w-full text-sm">
                <thead>
                    <tr className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300">
                        <th className="py-3 px-4 text-left font-semibold">Fecha</th>
                        <th className="py-3 px-4 text-left font-semibold">Entrada</th>
                        <th className="py-3 px-4 text-left font-semibold">Salida</th>
                        <th className="py-3 px-4 text-left font-semibold">Total</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-blue-900/30">
                    {filteredTimes.length > 0 ? (
                        filteredTimes.map((time) => (
                            <tr key={time.id} className="hover:bg-blue-500/5 transition-colors group">
                                <td className="py-3 px-4 text-slate-400">{time.date}</td>
                                <td className="py-3 px-4 text-slate-400">{time.checkIn}</td>
                                <td className="py-3 px-4 text-slate-400">{time.checkOut}</td>
                                <td className="py-3 px-4 font-medium text-blue-500 dark:text-blue-200">{time.total}</td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td className="py-10 text-center text-slate-400 dark:text-slate-500 italic">
                                No se encontraron registros para "{searchTerm}"
                            </td>
                        </tr>
                    ) }
                </tbody>
            </table>
        </div>
    </div>
)
}

