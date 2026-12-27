import { appendFile } from "node:fs/promises";

const { PUBLIC_GA_MEASUREMENT_ID, PUBLIC_FIREBASE_PROJECT_ID, PUBLIC_FIREBASE_APP_ID, GITHUB_ENV } =
  process.env;

if (PUBLIC_GA_MEASUREMENT_ID?.trim()) {
  process.stdout.write("GA4 설정을 배포 변수에서 읽었습니다.\n");
} else {
  try {
    const response = await fetch("https://modelfit-kr.web.app/__/firebase/init.json", {
      redirect: "error",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Firebase 설정 조회 실패");
    const config = await response.json();
    if (
      config.projectId !== "modelfit-kr" ||
      config.projectId !== PUBLIC_FIREBASE_PROJECT_ID ||
      !PUBLIC_FIREBASE_APP_ID ||
      config.appId !== PUBLIC_FIREBASE_APP_ID ||
      !/^G-[A-Z0-9]+$/.test(config.measurementId ?? "")
    ) {
      throw new Error("프로젝트, 웹 앱 또는 측정 ID 확인 필요");
    }
    await appendFile(GITHUB_ENV, `PUBLIC_GA_MEASUREMENT_ID=${config.measurementId}\n`);
    process.stdout.write("Firebase 웹 앱과 일치하는 GA4 설정을 확인했습니다.\n");
  } catch (error) {
    console.warn("::warning::GA4 미연결. PUBLIC_GA_MEASUREMENT_ID 설정 필요.", error.message);
  }
}
