import { useState, useMemo } from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import {
  reflectivityAtWavelength,
  calculateSpectrum,
  findPairsFor95Percent,
  getDesignSummary,
} from './dbrCalculator'

const DEFAULT_PARAMS = {
  nHigh: 2.5,
  nLow: 1.5,
  lambda0: 550,
  pairs: 10,
  nSubstrate: 1.5,
  nIncident: 1,
}

export default function App() {
  const [params, setParams] = useState(DEFAULT_PARAMS)
  const [autoPairs, setAutoPairs] = useState(true)
  const [result, setResult] = useState(null)

  const spectrum = useMemo(() => {
    if (!result) return []
    const { lambda0 } = params
    const range = lambda0 * 0.4
    return calculateSpectrum(
      { ...params, pairs: result.pairs },
      lambda0 - range,
      lambda0 + range,
      400
    )
  }, [result, params])

  const handleCalculate = () => {
    let pairs = params.pairs
    if (autoPairs) {
      pairs = findPairsFor95Percent(params)
    }
    const summary = getDesignSummary({ ...params, pairs })
    const R = reflectivityAtWavelength({ ...params, pairs }, params.lambda0)
    setResult({
      ...summary,
      pairs,
      centerReflectivity: (R * 100).toFixed(2),
    })
  }

  const updateParam = (key, value) => {
    const num = parseFloat(value)
    if (!isNaN(num)) {
      setParams((p) => ({ ...p, [key]: num }))
    }
    setResult(null)
  }

  return (
    <div className="app">
      <header>
        <h1>DBR 반사 필터 설계기</h1>
        <p>
          고/저 굴절률 물질 교차 적층으로 특정 파장대 95%+ 반사율 달성
        </p>
      </header>

      <div className="controls">
        <div className="card">
          <h3>굴절률</h3>
          <div className="input-group">
            <label>고굴절률 (n<sub>high</sub>)</label>
            <input
              type="number"
              step="0.01"
              min="1.01"
              value={params.nHigh}
              onChange={(e) => updateParam('nHigh', e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>저굴절률 (n<sub>low</sub>)</label>
            <input
              type="number"
              step="0.01"
              min="1"
              value={params.nLow}
              onChange={(e) => updateParam('nLow', e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <h3>설계 파라미터</h3>
          <div className="input-group">
            <label>중심 파장 (nm)</label>
            <input
              type="number"
              step="10"
              min="200"
              max="2000"
              value={params.lambda0}
              onChange={(e) => updateParam('lambda0', e.target.value)}
            />
          </div>
          <div className="input-group">
            <label>기판 굴절률</label>
            <input
              type="number"
              step="0.01"
              min="1"
              value={params.nSubstrate}
              onChange={(e) => updateParam('nSubstrate', e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <h3>층 구조</h3>
          <div className="auto-mode">
            <input
              type="checkbox"
              id="auto"
              checked={autoPairs}
              onChange={(e) => {
                setAutoPairs(e.target.checked)
                setResult(null)
              }}
            />
            <label htmlFor="auto">95% 반사율 자동 설계</label>
          </div>
          {!autoPairs && (
            <div className="input-group">
              <label>층 쌍 개수 (N)</label>
              <input
                type="number"
                min="1"
                max="50"
                value={params.pairs}
                onChange={(e) => updateParam('pairs', e.target.value)}
              />
            </div>
          )}
          <button className="btn-calculate" onClick={handleCalculate}>
            설계 계산
          </button>
        </div>
      </div>

      {result && (
        <>
          <div className="card chart-container">
            <h3>반사 스펙트럼</h3>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={spectrum} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="wavelength"
                  type="number"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(v) => `${v} nm`}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                />
                <Tooltip
                  formatter={([v]) => [`${Number(v).toFixed(2)}%`, '반사율']}
                  labelFormatter={(l) => `파장: ${l} nm`}
                />
                <ReferenceLine y={95} stroke="#d29922" strokeDasharray="4 4" strokeWidth={1.5} />
                <Line
                  type="monotone"
                  dataKey="reflectivity"
                  stroke="#58a6ff"
                  strokeWidth={2}
                  dot={false}
                  name="반사율"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3>설계 결과</h3>
            <div className="summary">
              <div className="summary-item">
                <div className="value">{result.centerReflectivity}%</div>
                <div className="label">중심 파장 반사율</div>
              </div>
              <div className="summary-item">
                <div className="value">{result.pairs}</div>
                <div className="label">층 쌍 수 (N)</div>
              </div>
              <div className="summary-item">
                <div className="value">{result.layers}</div>
                <div className="label">총 층 수</div>
              </div>
              <div className="summary-item">
                <div className="value">{result.dHigh} nm</div>
                <div className="label">고굴절률 층 두께</div>
              </div>
              <div className="summary-item">
                <div className="value">{result.dLow} nm</div>
                <div className="label">저굴절률 층 두께</div>
              </div>
              <div className="summary-item">
                <div className="value">{result.totalThickness} nm</div>
                <div className="label">총 두께</div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
