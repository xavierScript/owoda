import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const FALLBACK_RELEASES_URL = 'https://github.com/xavierScript/owoda/releases/latest'
const GITHUB_LATEST_API = 'https://api.github.com/repos/xavierScript/owoda/releases/latest'

interface GitHubReleaseAsset {
  name?: string
  browser_download_url?: string
}

interface GitHubReleaseResponse {
  assets?: GitHubReleaseAsset[]
}

export async function GET() {
  try {
    const res = await fetch(GITHUB_LATEST_API, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'owoda-web',
      },
      next: { revalidate: 300 },
    })

    if (res.ok) {
      const release = (await res.json()) as GitHubReleaseResponse
      const apkAsset = release.assets?.find(
        (asset) =>
          typeof asset.name === 'string' &&
          asset.name.toLowerCase().endsWith('.apk') &&
          typeof asset.browser_download_url === 'string',
      )

      if (apkAsset?.browser_download_url) {
        return NextResponse.redirect(apkAsset.browser_download_url, 302)
      }
    }
  } catch {
    // Fall back to GitHub releases page if GitHub API is unreachable
  }

  return NextResponse.redirect(FALLBACK_RELEASES_URL, 302)
}
