import { request } from 'node:https'
import { readFile } from 'node:fs/promises'
import { URL } from 'node:url'

const required = [
  'CI_API_V4_URL',
  'CI_PROJECT_ID',
  'CI_COMMIT_TAG',
  'CI_PROJECT_URL',
  'CI_PIPELINE_ID',
  'GITLAB_TOKEN',
]

for (const name of required) {
  if (!process.env[name]) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
}

const readReleaseDescription = async () => {
  try {
    return await readFile('release-description.md', 'utf8')
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    throw new Error('Missing release-description.md', { cause: error })
  }
}

const packageLinks = [
  {
    packageName: process.env.UI_PACKAGE_NAME,
    url: process.env.UI_DOWNLOAD_URL,
  },
  {
    packageName: process.env.MCP_PACKAGE_NAME,
    url: process.env.MCP_DOWNLOAD_URL,
  },
]
  .filter((link) => link.packageName && link.url)
  .map((link) => ({
    name: `Download ${link.packageName}`,
    url: link.url,
    link_type: 'package',
  }))

const releaseDescription = await readReleaseDescription()

const releasePayload = {
  name: process.env.RELEASE_NAME || `Bonyad ${process.env.CI_COMMIT_TAG}`,
  tag_name: process.env.CI_COMMIT_TAG,
  description: releaseDescription,
  assets: {
    links: [
      ...packageLinks,
      {
        name: 'Release pipeline',
        url: `${process.env.CI_PROJECT_URL}/-/pipelines/${process.env.CI_PIPELINE_ID}`,
        link_type: 'other',
      },
    ],
  },
}

const gitlabRequest = (method, pathname, payload) =>
  new Promise((resolve, reject) => {
    const url = new URL(`${process.env.CI_API_V4_URL}${pathname}`)
    const body = payload ? JSON.stringify(payload) : undefined

    const req = request(
      url,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          'PRIVATE-TOKEN': process.env.GITLAB_TOKEN,
          ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
        },
      },
      (res) => {
        let data = ''
        res.setEncoding('utf8')
        res.on('data', (chunk) => {
          data += chunk
        })
        res.on('end', () => {
          const response = data ? JSON.parse(data) : {}
          if (res.statusCode >= 200 && res.statusCode < 300) {
            resolve(response)
            return
          }
          const error = new Error(
            `GitLab API ${method} ${pathname} failed with ${res.statusCode}`,
          )
          error.statusCode = res.statusCode
          error.response = response
          reject(error)
        })
      },
    )

    req.on('error', reject)
    if (body) req.write(body)
    req.end()
  })

const projectPath = `/projects/${encodeURIComponent(process.env.CI_PROJECT_ID)}`
const releasePath = `${projectPath}/releases/${encodeURIComponent(process.env.CI_COMMIT_TAG)}`

const ensureReleaseLinks = async () => {
  for (const link of releasePayload.assets.links) {
    try {
      await gitlabRequest('POST', `${releasePath}/assets/links`, link)
    } catch (error) {
      if (error.statusCode !== 409) throw error
    }
  }
}

try {
  await gitlabRequest('POST', `${projectPath}/releases`, releasePayload)
} catch (error) {
  if (error.statusCode !== 409) throw error
  await gitlabRequest('PUT', releasePath, {
    name: releasePayload.name,
    description: releasePayload.description,
  })
  await ensureReleaseLinks()
}

console.log(
  `Release registered: ${process.env.CI_PROJECT_URL}/-/releases/${process.env.CI_COMMIT_TAG}`,
)
