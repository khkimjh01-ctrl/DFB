# DBR 반사 필터 설계기

고굴절률/저굴절률 물질을 교차 적층하여 특정 파장대에서 95% 이상 반사율을 갖는 **Distributed Bragg Reflector (DBR)** 필터를 설계하는 웹 앱입니다.

## 기능

- **굴절률 입력**: 고굴절률(n_high), 저굴절률(n_low) 설정
- **95% 자동 설계**: 목표 반사율 달성을 위한 최소 층 쌍 수 자동 계산
- **반사 스펙트럼**: 파장 대역별 반사율 그래프
- **설계 결과**: 각 층 두께, 총 두께, 층 수 등 요약

## 기술

- **전달 행렬법 (TMM)**: Quarter-wave stack 기반 Bragg 반사 계산
- Vite + React + Recharts

## 로컬 실행

```bash
npm install
npm run dev
```

## Vercel 배포

1. **GitHub에 업로드**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: DBR filter designer"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```

2. **Vercel 연결**
   - [vercel.com](https://vercel.com) 로그인
   - "Add New Project" → GitHub 저장소 선택
   - Framework Preset: Vite (자동 감지)
   - Deploy 클릭

`vercel.json`이 이미 설정되어 있어 별도 설정 없이 배포됩니다.
