/**
 * Distributed Bragg Reflector (DBR) / DFB 필터 설계
 * 전달 행렬법(Transfer Matrix Method)을 사용한 반사율 계산
 */

/**
 * 단일 층의 전달 행렬 계산
 * @param {number} n - 굴절률
 * @param {number} d - 두께 (nm)
 * @param {number} lambda - 파장 (nm)
 * @returns {[[number, number], [number, number]]} 2x2 전달 행렬
 */
function layerMatrix(n, d, lambda) {
  const beta = (2 * Math.PI / lambda) * n * d;
  const cosB = Math.cos(beta);
  const sinB = Math.sin(beta);
  return [
    [cosB, (1 / n) * sinB],
    [n * sinB, cosB],
  ];
}

/**
 * 2x2 행렬 곱셈 (복소수 연산 - 여기서는 실수만 사용)
 */
function matMul(A, B) {
  return [
    [
      A[0][0] * B[0][0] + A[0][1] * B[1][0],
      A[0][0] * B[0][1] + A[0][1] * B[1][1],
    ],
    [
      A[1][0] * B[0][0] + A[1][1] * B[1][0],
      A[1][0] * B[0][1] + A[1][1] * B[1][1],
    ],
  ];
}

/**
 * 주어진 파장에서 DBR 반사율 계산
 * @param {Object} params - DBR 파라미터
 * @param {number} params.nHigh - 고굴절률
 * @param {number} params.nLow - 저굴절률
 * @param {number} params.lambda0 - 설계 중심 파장 (nm)
 * @param {number} params.pairs - 층 쌍 개수 (고-저 한 세트)
 * @param {number} params.nSubstrate - 기판 굴절률
 * @param {number} params.nIncident - 입사 매질 굴절률 (공기=1)
 * @param {number} lambda - 계산할 파장 (nm)
 * @returns {number} 반사율 (0~1)
 */
export function reflectivityAtWavelength(params, lambda) {
  const {
    nHigh,
    nLow,
    lambda0,
    pairs,
    nSubstrate = 1.5,
    nIncident = 1,
  } = params;

  const dHigh = lambda0 / (4 * nHigh);
  const dLow = lambda0 / (4 * nLow);

  let M = [
    [1, 0],
    [0, 1],
  ];

  for (let i = 0; i < pairs; i++) {
    const MHigh = layerMatrix(nHigh, dHigh, lambda);
    const MLow = layerMatrix(nLow, dLow, lambda);
    M = matMul(M, MHigh);
    M = matMul(M, MLow);
  }

  const [m11, m12] = M[0];
  const [m21, m22] = M[1];

  const numerator =
    m11 * nIncident +
    m12 * nIncident * nSubstrate -
    m21 -
    m22 * nSubstrate;
  const denominator =
    m11 * nIncident +
    m12 * nIncident * nSubstrate +
    m21 +
    m22 * nSubstrate;

  const r = numerator / denominator;
  const R = r * r;
  return Math.max(0, Math.min(1, R));
}

/**
 * 파장 범위에 대한 반사 스펙트럼 계산
 */
export function calculateSpectrum(params, lambdaMin, lambdaMax, points = 500) {
  const spectrum = [];
  const step = (lambdaMax - lambdaMin) / (points - 1);

  for (let i = 0; i < points; i++) {
    const lambda = lambdaMin + i * step;
    const R = reflectivityAtWavelength(params, lambda);
    spectrum.push({ wavelength: lambda, reflectivity: R * 100 });
  }

  return spectrum;
}

/**
 * 95% 이상 반사율을 달성하는 최소 층 쌍 개수 계산
 */
export function findPairsFor95Percent(params) {
  const { nHigh, nLow, lambda0, nSubstrate = 1.5, nIncident = 1 } = params;

  for (let pairs = 1; pairs <= 50; pairs++) {
    const R = reflectivityAtWavelength(
      { ...params, pairs },
      lambda0
    );
    if (R >= 0.95) {
      return pairs;
    }
  }
  return 50;
}

/**
 * 설계 결과 요약 (층 두께, 총 두께 등)
 */
export function getDesignSummary(params) {
  const { nHigh, nLow, lambda0, pairs } = params;
  const dHigh = lambda0 / (4 * nHigh);
  const dLow = lambda0 / (4 * nLow);
  const totalThickness = pairs * (dHigh + dLow);
  const R = reflectivityAtWavelength(params, lambda0);

  return {
    dHigh: dHigh.toFixed(2),
    dLow: dLow.toFixed(2),
    totalThickness: totalThickness.toFixed(2),
    centerReflectivity: (R * 100).toFixed(2),
    pairs,
    layers: pairs * 2,
  };
}
