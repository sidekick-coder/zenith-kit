#!/usr/bin/env node
import path from 'node:path'
import fs from 'node:fs'
import os from 'node:os'
import cp from 'node:child_process'

import { CliWrapperService, EnvService } from '@sidekick-coder/zenith-kit/server'
import { BaseException } from '@sidekick-coder/zenith-kit/shared'

const cwd = process.cwd()

EnvService.config({
    path: path.join(cwd, '.env'),
    quiet: true
})


let ZENITH_VERSION = 'v0.5.0'
let ZENITH_BASE_PATH = process.env.ZENITH_BASE_PATH
let ZENITH_KIT_DEBUG = process.env.ZENITH_KIT_DEBUG == 'true'

const cacheDir = path.resolve(os.homedir(), '.zenith-kit', 'core', `${ZENITH_VERSION}`)

function log(message) {
    if (ZENITH_KIT_DEBUG) {
        console.log(message)
    }
}

if (!ZENITH_BASE_PATH && !fs.existsSync(cacheDir)) {

    const stdio = ZENITH_KIT_DEBUG ? 'inherit' : 'ignore'
    const env = { ...process.env, NODE_ENV: 'development' }

    fs.mkdirSync(path.dirname(cacheDir), { recursive: true })

    log(`[kit] downloading core package v${ZENITH_VERSION} in ${cacheDir}...`)
    cp.execSync(`git clone --depth 1 --branch ${ZENITH_VERSION} https://github.com/sidekick-coder/zenith.git ${cacheDir}`, { stdio })

    log(`[kit] installing core dependencies...`)
    cp.execSync(`cd ${cacheDir} && npm install`, { stdio, env  })

    log(`[kit] building core...`)
    cp.execSync(`cd ${cacheDir} && npm run build`, { stdio, env })

    log(`[kit] core package ready, subsequent runs will be faster!`)
}

if (!ZENITH_BASE_PATH && fs.existsSync(cacheDir)) {
    log(`[kit] using cached zenith ${ZENITH_VERSION} from ${cacheDir}...`)
    ZENITH_BASE_PATH = cacheDir
}

if (!ZENITH_BASE_PATH) {
    throw new BaseException('An eror happened while trying to set the ZENITH_BASE_PATH environment variable. Please set it manually and try again.')
}

const wrapper = CliWrapperService
    .create()
    .setBasePath(ZENITH_BASE_PATH)

const plugins = [cwd]
const dataPath = process.env.ZENITH_DATA_PATH || path.join(cwd, 'data')

if (process.env.ZENITH_PLUGIN) {
    const extraPlugins = process.env.ZENITH_PLUGIN.split(':')

    plugins.push(...extraPlugins)
}

const watchEntries = []

if (process.env.ZENITH_SERVER_WATCH) {
    const watchDirs = process.env.ZENITH_SERVER_WATCH.split(':')

    watchDirs.forEach(dir => watchEntries.push(path.join(cwd, dir)))

    wrapper.addEnv('ZENITH_SERVER_WATCH', watchEntries.join(':'))
}

wrapper
    .addEnv('ZENITH_BASE_PATH', ZENITH_BASE_PATH)
    .addEnv('ZENITH_DATA_PATH', dataPath)
    .addEnv('ZENITH_PLUGIN', plugins.join(':'))
    .addEnv('ZENITH_KIT_PLUGIN_DIR', cwd)
    .run()
