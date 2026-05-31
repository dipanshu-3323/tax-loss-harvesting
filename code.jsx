import { useState, useEffect, useMemo } from "react";

// ─── Mock API ────────────────────────────────────────────────────────────────

const fetchCapitalGains = () =>
  new Promise((res) =>
    setTimeout(
      () =>
        res({
          capitalGains: {
            stcg: { profits: 3000, losses: 1200 },
            ltcg: { profits: 8500, losses: 2100 },
          },
        }),
      700
    )
  );

const fetchHoldings = () =>
  new Promise((res) =>
    setTimeout(
      () =>
        res([
          {
            id: 1,
            coin: "Bitcoin",
            symbol: "BTC",
            logo: "https://assets.coingecko.com/coins/images/1/thumb/bitcoin.png",
            totalHolding: 0.42,
            avgBuyPrice: 2450000,
            currentPrice: 5300000,
            shortTermGain: 450000,
            longTermGain: 750000,
          },
          {
            id: 2,
            coin: "Ethereum",
            symbol: "ETH",
            logo: "https://assets.coingecko.com/coins/images/279/thumb/ethereum.png",
            totalHolding: 3.5,
            avgBuyPrice: 120000,
            currentPrice: 180000,
            shortTermGain: 500,
            longTermGain: -1000,
          },
          {
            id: 3,
            coin: "Solana",
            symbol: "SOL",
            logo: "https://assets.coingecko.com/coins/images/4128/thumb/solana.png",
            totalHolding: 25,
            avgBuyPrice: 4500,
            currentPrice: 8200,
            shortTermGain: -18000,
            longTermGain: 32000,
          },
          {
            id: 4,
            coin: "Cardano",
            symbol: "ADA",
            logo: "https://assets.coingecko.com/coins/images/975/thumb/cardano.png",
            totalHolding: 5000,
            avgBuyPrice: 28,
            currentPrice: 18,
            shortTermGain: -12000,
            longTermGain: -35000,
          },
          {
            id: 5,
            coin: "Polygon",
            symbol: "MATIC",
            logo: "https://assets.coingecko.com/coins/images/4713/thumb/matic-token-icon.png",
            totalHolding: 800,
            avgBuyPrice: 55,
            currentPrice: 90,
            shortTermGain: 9200,
            longTermGain: -4800,
          },
          {
            id: 6,
            coin: "Chainlink",
            symbol: "LINK",
            logo: "https://assets.coingecko.com/coins/images/877/thumb/chainlink-new-logo.png",
            totalHolding: 120,
            avgBuyPrice: 780,
            currentPrice: 1250,
            shortTermGain: 21000,
            longTermGain: 35400,
          },
          {
            id: 7,
            coin: "Avalanche",
            symbol: "AVAX",
            logo: "https://assets.coingecko.com/coins/images/12559/thumb/Avalanche_Circle_RedWhite_Trans.png",
            totalHolding: 60,
            avgBuyPrice: 1800,
            currentPrice: 1400,
            shortTermGain: -6000,
            longTermGain: -18000,
          },
          {
            id: 8,
            coin: "Uniswap",
            symbol: "UNI",
            logo: "https://assets.coingecko.com/coins/images/12504/thumb/uniswap-uni.png",
            totalHolding: 200,
            avgBuyPrice: 420,
            currentPrice: 680,
            shortTermGain: 15600,
            longTermGain: 36400,
          },
        ]),
      900
    )
  );

// ─── Helpers ─────────────────────────────────────────────────────────────────

const fmt = (n) => {
  const abs = Math.abs(n);
  let str;
  if (abs >= 1e7) str = "₹" + (abs / 1e7).toFixed(2) + "Cr";
  else if (abs >= 1e5) str = "₹" + (abs / 1e5).toFixed(2) + "L";
  else str = "₹" + abs.toLocaleString("en-IN");
  return n < 0 ? "-" + str : str;
};

const fmtPrice = (n) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

// ─── Components ──────────────────────────────────────────────────────────────

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 120 }}>
      <div style={{
        width: 36, height: 36,
        border: "3px solid rgba(255,255,255,0.1)",
        borderTop: "3px solid #3b82f6",
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite"
      }} />
    </div>
  );
}

function GainRow({ label, profits, losses, net }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>
      <div style={{ display: "flex", gap: 10 }}>
        <div style={{ flex: 1, background: "rgba(255,255,255,0.06)", borderRadius: 8, padding: "8px 12px" }}>
          <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 10, marginBottom: 3 }}>Profits</div>
          <div style={{ color: "#4ade80", fontWeight: 700, fontSize: 13 }}>{fmt(profits)}</div>
        </div>
        <div style={{ flex: 1, background: "rgba(255,255,255,0.06)", borderRadius: 8, padding: "8px 12px" }}>
          <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 10, marginBottom: 3 }}>Losses</div>
          <div style={{ color: "#f87171", fontWeight: 700, fontSize: 13 }}>{fmt(-losses)}</div>
        </div>
        <div style={{ flex: 1, background: "rgba(255,255,255,0.06)", borderRadius: 8, padding: "8px 12px" }}>
          <div style={{ color: "rgba(255,255,255,0.45)", fontSize: 10, marginBottom: 3 }}>Net</div>
          <div style={{ color: net >= 0 ? "#4ade80" : "#f87171", fontWeight: 700, fontSize: 13 }}>{fmt(net)}</div>
        </div>
      </div>
    </div>
  );
}

function CapitalGainsCard({ title, data, savings, isBlue }) {
  const stNet = data.stcg.profits - data.stcg.losses;
  const ltNet = data.ltcg.profits - data.ltcg.losses;
  const realised = stNet + ltNet;

  const bg = isBlue
    ? "linear-gradient(135deg, #1d4ed8 0%, #1e40af 60%, #1e3a8a 100%)"
    : "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)";

  return (
    <div style={{
      background: bg,
      borderRadius: 16,
      padding: 22,
      flex: 1,
      minWidth: 0,
      border: isBlue ? "1px solid rgba(99,179,237,0.25)" : "1px solid rgba(255,255,255,0.07)",
      boxShadow: isBlue ? "0 8px 32px rgba(29,78,216,0.35)" : "0 8px 32px rgba(0,0,0,0.3)",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* decorative circle */}
      <div style={{
        position: "absolute", right: -30, top: -30,
        width: 120, height: 120,
        background: isBlue ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.03)",
        borderRadius: "50%",
      }} />
      <div style={{
        fontFamily: "'DM Sans', sans-serif",
        fontWeight: 700,
        fontSize: 15,
        color: "white",
        marginBottom: 16,
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}>
        {isBlue ? (
          <span style={{ fontSize: 16 }}>✦</span>
        ) : (
          <span style={{ fontSize: 16 }}>◈</span>
        )}
        {title}
      </div>

      <GainRow
        label="Short-Term Capital Gains"
        profits={data.stcg.profits}
        losses={data.stcg.losses}
        net={stNet}
      />
      <GainRow
        label="Long-Term Capital Gains"
        profits={data.ltcg.profits}
        losses={data.ltcg.losses}
        net={ltNet}
      />

      <div style={{
        borderTop: "1px solid rgba(255,255,255,0.12)",
        paddingTop: 14,
        marginTop: 4,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}>
        <span style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, fontWeight: 600 }}>
          Realised Capital Gains
        </span>
        <span style={{
          color: realised >= 0 ? "#4ade80" : "#f87171",
          fontWeight: 800, fontSize: 16,
        }}>
          {fmt(realised)}
        </span>
      </div>

      {savings !== null && savings > 0 && (
        <div style={{
          marginTop: 14,
          background: "rgba(74,222,128,0.15)",
          border: "1px solid rgba(74,222,128,0.3)",
          borderRadius: 10,
          padding: "10px 14px",
          display: "flex",
          alignItems: "center",
          gap: 8,
        }}>
          <span style={{ fontSize: 18 }}>🎉</span>
          <span style={{ color: "#4ade80", fontWeight: 700, fontSize: 13 }}>
            You're going to save {fmt(savings)} in taxes!
          </span>
        </div>
      )}
    </div>
  );
}

function HoldingsTable({ holdings, selected, onToggle, onToggleAll, showAll, setShowAll }) {
  const displayedHoldings = showAll ? holdings : holdings.slice(0, 5);
  const allSelected = holdings.length > 0 && holdings.every(h => selected.has(h.id));
  const someSelected = holdings.some(h => selected.has(h.id)) && !allSelected;

  const thStyle = {
    padding: "12px 14px",
    textAlign: "left",
    color: "rgba(255,255,255,0.4)",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.07em",
    textTransform: "uppercase",
    whiteSpace: "nowrap",
    borderBottom: "1px solid rgba(255,255,255,0.07)",
  };

  const tdStyle = {
    padding: "13px 14px",
    borderBottom: "1px solid rgba(255,255,255,0.05)",
    fontSize: 13,
    color: "rgba(255,255,255,0.85)",
    verticalAlign: "middle",
  };

  return (
    <div style={{
      background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
      borderRadius: 16,
      border: "1px solid rgba(255,255,255,0.07)",
      overflow: "hidden",
      boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
    }}>
      <div style={{ padding: "18px 22px 14px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: "white", fontFamily: "'DM Sans', sans-serif" }}>
          Holdings
        </div>
        {selected.size > 0 && (
          <div style={{ color: "#3b82f6", fontSize: 12, fontWeight: 600 }}>
            {selected.size} selected
          </div>
        )}
      </div>
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 700 }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, width: 44, textAlign: "center" }}>
                <input
                  type="checkbox"
                  checked={allSelected}
                  ref={el => { if (el) el.indeterminate = someSelected; }}
                  onChange={() => onToggleAll()}
                  style={{ accentColor: "#3b82f6", width: 15, height: 15, cursor: "pointer" }}
                />
              </th>
              <th style={thStyle}>Asset</th>
              <th style={{ ...thStyle, textAlign: "right" }}>Holdings</th>
              <th style={{ ...thStyle, textAlign: "right" }}>Avg Buy Price</th>
              <th style={{ ...thStyle, textAlign: "right" }}>Current Price</th>
              <th style={{ ...thStyle, textAlign: "right" }}>Short-Term Gain</th>
              <th style={{ ...thStyle, textAlign: "right" }}>Long-Term Gain</th>
              <th style={{ ...thStyle, textAlign: "right" }}>Amount to Sell</th>
            </tr>
          </thead>
          <tbody>
            {displayedHoldings.map((h) => {
              const isSel = selected.has(h.id);
              const totalValue = h.totalHolding * h.currentPrice;
              return (
                <tr
                  key={h.id}
                  onClick={() => onToggle(h.id)}
                  style={{
                    cursor: "pointer",
                    background: isSel ? "rgba(59,130,246,0.1)" : "transparent",
                    transition: "background 0.15s",
                  }}
                  onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = "rgba(255,255,255,0.03)"; }}
                  onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = "transparent"; }}
                >
                  <td style={{ ...tdStyle, textAlign: "center" }}>
                    <input
                      type="checkbox"
                      checked={isSel}
                      onChange={() => onToggle(h.id)}
                      onClick={e => e.stopPropagation()}
                      style={{ accentColor: "#3b82f6", width: 15, height: 15, cursor: "pointer" }}
                    />
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <img
                        src={h.logo}
                        alt={h.symbol}
                        style={{ width: 30, height: 30, borderRadius: "50%", background: "rgba(255,255,255,0.1)" }}
                        onError={e => { e.target.style.display = "none"; }}
                      />
                      <div>
                        <div style={{ fontWeight: 700, color: "white", fontSize: 13 }}>{h.coin}</div>
                        <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>{h.symbol}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    <div style={{ fontWeight: 600 }}>{h.totalHolding} {h.symbol}</div>
                    <div style={{ color: "rgba(255,255,255,0.4)", fontSize: 11 }}>{fmtPrice(totalValue)}</div>
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>{fmtPrice(h.avgBuyPrice)}</td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>{fmtPrice(h.currentPrice)}</td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    <span style={{
                      color: h.shortTermGain >= 0 ? "#4ade80" : "#f87171",
                      fontWeight: 700,
                    }}>
                      {fmt(h.shortTermGain)}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    <span style={{
                      color: h.longTermGain >= 0 ? "#4ade80" : "#f87171",
                      fontWeight: 700,
                    }}>
                      {fmt(h.longTermGain)}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, textAlign: "right" }}>
                    {isSel ? (
                      <span style={{
                        color: "white",
                        fontWeight: 700,
                        background: "rgba(59,130,246,0.2)",
                        border: "1px solid rgba(59,130,246,0.4)",
                        borderRadius: 6,
                        padding: "3px 8px",
                        fontSize: 12,
                      }}>
                        {fmtPrice(totalValue)}
                      </span>
                    ) : (
                      <span style={{ color: "rgba(255,255,255,0.2)", fontSize: 12 }}>—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {holdings.length > 5 && (
        <div style={{ padding: "14px 22px", borderTop: "1px solid rgba(255,255,255,0.07)", textAlign: "center" }}>
          <button
            onClick={() => setShowAll(v => !v)}
            style={{
              background: "rgba(59,130,246,0.1)",
              border: "1px solid rgba(59,130,246,0.3)",
              color: "#60a5fa",
              borderRadius: 8,
              padding: "8px 20px",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.target.style.background = "rgba(59,130,246,0.2)"; }}
            onMouseLeave={e => { e.target.style.background = "rgba(59,130,246,0.1)"; }}
          >
            {showAll ? "Show Less ↑" : `View All (${holdings.length}) ↓`}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [capitalGains, setCapitalGains] = useState(null);
  const [holdings, setHoldings] = useState([]);
  const [loadingGains, setLoadingGains] = useState(true);
  const [loadingHoldings, setLoadingHoldings] = useState(true);
  const [errorGains, setErrorGains] = useState(null);
  const [errorHoldings, setErrorHoldings] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    fetchCapitalGains()
      .then(d => setCapitalGains(d.capitalGains))
      .catch(() => setErrorGains("Failed to load capital gains."))
      .finally(() => setLoadingGains(false));

    fetchHoldings()
      .then(d => setHoldings(d))
      .catch(() => setErrorHoldings("Failed to load holdings."))
      .finally(() => setLoadingHoldings(false));
  }, []);

  const postHarvestGains = useMemo(() => {
    if (!capitalGains) return null;
    let stProfitsDelta = 0, stLossesDelta = 0;
    let ltProfitsDelta = 0, ltLossesDelta = 0;

    holdings.forEach(h => {
      if (!selected.has(h.id)) return;
      if (h.shortTermGain > 0) stProfitsDelta += h.shortTermGain;
      else stLossesDelta += Math.abs(h.shortTermGain);
      if (h.longTermGain > 0) ltProfitsDelta += h.longTermGain;
      else ltLossesDelta += Math.abs(h.longTermGain);
    });

    return {
      stcg: {
        profits: capitalGains.stcg.profits + stProfitsDelta,
        losses: capitalGains.stcg.losses + stLossesDelta,
      },
      ltcg: {
        profits: capitalGains.ltcg.profits + ltProfitsDelta,
        losses: capitalGains.ltcg.losses + ltLossesDelta,
      },
    };
  }, [capitalGains, holdings, selected]);

  const savings = useMemo(() => {
    if (!capitalGains || !postHarvestGains) return null;
    const preNet =
      (capitalGains.stcg.profits - capitalGains.stcg.losses) +
      (capitalGains.ltcg.profits - capitalGains.ltcg.losses);
    const postNet =
      (postHarvestGains.stcg.profits - postHarvestGains.stcg.losses) +
      (postHarvestGains.ltcg.profits - postHarvestGains.ltcg.losses);
    return preNet > postNet ? preNet - postNet : null;
  }, [capitalGains, postHarvestGains]);

  const handleToggle = (id) => {
    setSelected(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleToggleAll = () => {
    if (holdings.every(h => selected.has(h.id))) {
      setSelected(new Set());
    } else {
      setSelected(new Set(holdings.map(h => h.id)));
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #060d1a; font-family: 'DM Sans', sans-serif; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fade-up { animation: fadeUp 0.45s ease forwards; }
        .fade-up-1 { animation-delay: 0.05s; opacity: 0; }
        .fade-up-2 { animation-delay: 0.15s; opacity: 0; }
        .fade-up-3 { animation-delay: 0.25s; opacity: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: rgba(255,255,255,0.03); }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.12); border-radius: 3px; }
      `}</style>

      <div style={{ minHeight: "100vh", background: "#060d1a", padding: "0 0 60px" }}>
        {/* Header */}
        <div style={{
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          padding: "16px 32px",
          display: "flex",
          alignItems: "center",
          gap: 12,
          background: "rgba(0,0,0,0.3)",
          backdropFilter: "blur(12px)",
          position: "sticky", top: 0, zIndex: 100,
        }}>
          <div style={{
            width: 32, height: 32,
            background: "linear-gradient(135deg, #3b82f6, #1d4ed8)",
            borderRadius: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, color: "white", fontSize: 14,
          }}>K</div>
          <span style={{ color: "white", fontWeight: 800, fontSize: 17, letterSpacing: "-0.01em" }}>KoinX</span>
          <div style={{ flex: 1 }} />
          <span style={{
            background: "rgba(59,130,246,0.15)",
            border: "1px solid rgba(59,130,246,0.3)",
            color: "#60a5fa",
            fontSize: 11,
            fontWeight: 700,
            padding: "4px 10px",
            borderRadius: 20,
            letterSpacing: "0.06em",
          }}>TAX LOSS HARVESTING</span>
        </div>

        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px" }}>
          {/* Page title */}
          <div className="fade-up fade-up-1" style={{ marginBottom: 28 }}>
            <h1 style={{
              color: "white",
              fontWeight: 800,
              fontSize: 26,
              letterSpacing: "-0.02em",
              marginBottom: 6,
            }}>Tax Loss Harvesting</h1>
            <p style={{ color: "rgba(255,255,255,0.4)", fontSize: 14 }}>
              Optimise your tax liability by strategically realising losses before the financial year ends.
            </p>
          </div>

          {/* Capital Gains Cards */}
          <div className="fade-up fade-up-2" style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
            {loadingGains ? (
              <div style={{ flex: 1, minHeight: 200, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Spinner />
              </div>
            ) : errorGains ? (
              <div style={{ flex: 1, color: "#f87171", padding: 20 }}>{errorGains}</div>
            ) : capitalGains && postHarvestGains ? (
              <>
                <CapitalGainsCard
                  title="Pre Harvesting"
                  data={capitalGains}
                  savings={null}
                  isBlue={false}
                />
                <CapitalGainsCard
                  title="After Harvesting"
                  data={postHarvestGains}
                  savings={savings}
                  isBlue={true}
                />
              </>
            ) : null}
          </div>

          {/* Holdings Table */}
          <div className="fade-up fade-up-3">
            {loadingHoldings ? (
              <div style={{
                background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                borderRadius: 16,
                border: "1px solid rgba(255,255,255,0.07)",
                padding: 40,
              }}>
                <Spinner />
              </div>
            ) : errorHoldings ? (
              <div style={{ color: "#f87171", padding: 20 }}>{errorHoldings}</div>
            ) : (
              <HoldingsTable
                holdings={holdings}
                selected={selected}
                onToggle={handleToggle}
                onToggleAll={handleToggleAll}
                showAll={showAll}
                setShowAll={setShowAll}
              />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
