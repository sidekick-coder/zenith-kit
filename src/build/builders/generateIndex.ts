import fg from 'fast-glob'
import fs from 'fs'
import path from 'path'

export interface IndexOptions {
    folders?: string[]
    filename: string
    patterns?: string[]
    ignore?: string[]
}

// generate indexes for folders 
export async function generateIndex(options: IndexOptions) {
    const filename = options.filename

    const folders = options.folders || []
    const patterns = options.patterns || []
    const defaultIgnore = [
        "**/node_modules",
        "**/*.d.ts",
        "**/*.spec.ts",
        "**/*.spec-d.ts",
        "**/*.test.ts",
        "**/*.test-d.ts",
    ]

    for (const folder of folders) {
        patterns.push(`${folder}/**/*.ts`, `${folder}/**/*.js`)
    }

    const ignore = options.ignore || []

    let content = ''

    const files = await fg(patterns, {
        ignore: [...defaultIgnore, ...ignore],
    })

    for (const file of files) {
        const filePath = path.relative(path.dirname(filename), file)
        const extension = path.extname(file)

        const fileContent = await fs.promises.readFile(file, 'utf-8')

        let shouldExportDefault = 
                fileContent.includes('export default') 
                && !filePath.includes('generateIndex.ts')
                && !filePath.includes('generateIndexFile.ts')

        if (file.endsWith('.vue')) {
            shouldExportDefault = true
        }

        content += `export * from './${filePath}'\n`

        // default export 
        if (shouldExportDefault) {
            content += `export { default as ${path.basename(file, extension)} } from './${filePath}'\n`
        }
    }

    content = content.trim()

    await fs.promises.writeFile(filename, content)
}
