"use client"

import { useState, useEffect } from "react"
import { supabase } from "../../../lib/supabase"
import { useRouter } from "next/navigation"
import { generateDraw, countMatches } from "../../../lib/draw-engine"
import { calculatePrize } from "../../../lib/prize-pool"
import { motion } from "framer-motion"

export default function Dashboard() {
  const router = useRouter()

  const [score, setScore] = useState("")
  const [scores, setScores] = useState<any[]>([])
  const [draw, setDraw] = useState<number[]>([])
  const [matches, setMatches] = useState(0)
  const [prize, setPrize] = useState("")
  const [subscription, setSubscription] = useState("")
  const [expiry, setExpiry] = useState("")
  const [charity, setCharity] = useState("")
  const [percentage, setPercentage] = useState(10)

  useEffect(() => {
    checkUser()
    fetchScores()
    fetchSubscription()
    fetchCharity()
  }, [])

  const checkUser = async () => {
    const { data } = await supabase.auth.getUser()
    if (!data.user) router.push("/login")
  }

  const fetchScores = async () => {
    const { data } = await supabase
      .from("scores")
      .select("*")
      .order("created_at", { ascending: false })

    if (data) setScores(data)
  }

  const fetchSubscription = async () => {
    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) return

    const { data } = await supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", user.id)
      .single()

    if (data) {
      setSubscription(data.plan)
      setExpiry(data.expiry_date)
    }
  }

  const subscribe = async (plan: string) => {
    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) return

    const expiryDate =
      plan === "Monthly"
        ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)

    await supabase.from("subscriptions").insert({
      user_id: user.id,
      plan,
      expiry_date: expiryDate,
    })

    setSubscription(plan)
    setExpiry(expiryDate.toISOString())
  }

  const fetchCharity = async () => {
    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) return

    const { data } = await supabase
      .from("user_charity")
      .select("*")
      .eq("user_id", user.id)
      .single()

    if (data) {
      setCharity(data.charity)
      setPercentage(data.percentage)
    }
  }

  const saveCharity = async () => {
    if (!charity) {
      alert("Please select a charity")
      return
    }

    if (percentage < 10) {
      alert("Minimum 10% required")
      return
    }

    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) return

    await supabase.from("user_charity").upsert({
      user_id: user.id,
      charity,
      percentage,
    })

    alert("Charity saved!")
  }

  const addScore = async () => {
    if (+score < 1 || +score > 45) {
      alert("Score must be between 1 and 45")
      return
    }

    const { data: userData } = await supabase.auth.getUser()
    const user = userData.user
    if (!user) return

    await supabase.from("scores").insert({
      score: +score,
      user_id: user.id,
    })

    fetchScores()
    setScore("")
  }

  const runDraw = () => {
    const drawNumbers = generateDraw()
    setDraw(drawNumbers)

    const userScores = scores.map((s) => s.score)
    const matchCount = countMatches(userScores, drawNumbers)
    const prizeResult = calculatePrize(matchCount)

    setMatches(matchCount)
    setPrize(prizeResult)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-100 to-blue-100 p-6">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-extrabold text-center mb-4">
            Play Golf. Win Big. Make an Impact ⛳❤️
          </h1>

          <p className="text-center text-gray-600 mb-6">
            Track scores, win rewards, and support charities.
          </p>
        </motion.div>

        {/* Subscription */}
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white shadow rounded p-4">
          <h2 className="font-semibold mb-2">Subscription</h2>

          {subscription ? (
            <div className="text-green-600">
              <p>Active Plan: {subscription}</p>
              <p className="text-sm">
                Expires: {new Date(expiry).toLocaleDateString()}
              </p>
            </div>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => subscribe("Monthly")}
                className="bg-green-500 hover:bg-green-600 transition text-white p-2 rounded w-full">
                Monthly
              </button>
              <button onClick={() => subscribe("Yearly")}
                className="bg-purple-500 hover:bg-purple-600 transition text-white p-2 rounded w-full">
                Yearly
              </button>
            </div>
          )}
        </motion.div>

        {/* Charity */}
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white shadow rounded p-4 mt-4">
          <h2 className="font-semibold mb-2">Charity Contribution</h2>

          <select value={charity}
            onChange={(e) => setCharity(e.target.value)}
            className="border p-2 rounded w-full">
            <option value="">Select Charity</option>
            <option>Red Cross</option>
            <option>UNICEF</option>
            <option>Save the Children</option>
          </select>

          <input type="number" value={percentage}
            onChange={(e) => setPercentage(Number(e.target.value))}
            className="border p-2 rounded w-full mt-2"
            placeholder="Contribution %" />

          <button onClick={saveCharity}
            className="bg-blue-500 hover:bg-blue-600 transition text-white p-2 rounded mt-2 w-full">
            Save Charity
          </button>

          {charity && (
            <p className="text-green-600 mt-2 text-sm">
              You contribute {percentage}% to {charity}
            </p>
          )}
        </motion.div>

        {/* Score */}
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white shadow rounded p-4 mt-4">
          <input value={score}
            onChange={(e) => setScore(e.target.value)}
            className="border p-2 rounded w-full"
            placeholder="Enter score (1-45)" />

          <button onClick={addScore}
            className="bg-black hover:bg-gray-800 transition text-white p-2 mt-2 w-full rounded">
            Add Score
          </button>

          {scores.map((s) => (
            <div key={s.id}>{s.score}</div>
          ))}
        </motion.div>

        {/* Draw */}
        <motion.div whileHover={{ scale: 1.02 }} className="bg-white shadow rounded p-4 mt-4">
          <button onClick={runDraw}
            className="bg-blue-600 hover:bg-blue-700 transition text-white p-2 rounded w-full">
            Run Monthly Draw
          </button>

          {draw.length > 0 && (
            <div className="mt-2">
              <p>Draw: {draw.join(", ")}</p>
              <p>Matches: {matches}</p>
              <p>Prize: {prize}</p>
            </div>
          )}
        </motion.div>

      </div>
    </div>
  )
}