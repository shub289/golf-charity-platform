"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"

export default function AdminPage() {
  const [results, setResults] = useState<any[]>([])
  const [draws, setDraws] = useState<any[]>([])

  useEffect(() => {
    fetchResults()
    fetchDraws()
  }, [])

  const fetchResults = async () => {
    const { data } = await supabase
      .from("results")
      .select("*")
      .order("created_at", { ascending: false })

    if (data) setResults(data)
  }

  const fetchDraws = async () => {
    const { data } = await supabase
      .from("draws")
      .select("*")
      .order("created_at", { ascending: false })

    if (data) setDraws(data)
  }

  const updateStatus = async (id: string, status: string) => {
    await supabase
      .from("results")
      .update({ status })
      .eq("id", id)

    fetchResults()
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto">

        <h1 className="text-4xl font-bold text-center mb-6">
          Admin Control Panel ⚙️
        </h1>

        {/* Draws */}
        <div className="bg-white shadow rounded p-4 mb-6">
          <h2 className="font-semibold mb-3">Recent Draws</h2>

          {draws.slice(0, 3).map((d) => (
            <div key={d.id} className="border p-3 rounded mb-2">
              <p><strong>Numbers:</strong> {d.numbers.join(", ")}</p>
              <p className="text-sm text-gray-500">
                {new Date(d.created_at).toLocaleString()}
              </p>
            </div>
          ))}
        </div>

        {/* Results */}
        <div className="bg-white shadow rounded p-4">
          <h2 className="font-semibold mb-3">Manage Winners</h2>

          {results.slice(0, 5).map((r) => (
            <div key={r.id} className="border p-3 rounded mb-2">
              <p><strong>Matches:</strong> {r.matches}</p>
              <p><strong>Prize:</strong> {r.prize}</p>
              <p><strong>Status:</strong> {r.status}</p>

              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => updateStatus(r.id, "Approved")}
                  className="bg-green-500 hover:bg-green-600 transition text-white px-3 py-1 rounded"
                >
                  Approve
                </button>

                <button
                  onClick={() => updateStatus(r.id, "Rejected")}
                  className="bg-red-500 hover:bg-red-600 transition text-white px-3 py-1 rounded"
                >
                  Reject
                </button>

                <button
                  onClick={() => updateStatus(r.id, "Paid")}
                  className="bg-blue-500 hover:bg-blue-600 transition text-white px-3 py-1 rounded"
                >
                  Paid
                </button>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}