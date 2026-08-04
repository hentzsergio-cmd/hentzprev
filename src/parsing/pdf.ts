import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

export interface PaginaTexto {
  pagina: number
  texto: string
}

/** Extrai o texto de um PDF (por página) a partir de um ArquivoBuffer. */
export async function extrairTextoPdf(data: ArrayBuffer): Promise<PaginaTexto[]> {
  const doc = await pdfjs.getDocument({ data }).promise
  const paginas: PaginaTexto[] = []
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i)
    const content = await page.getTextContent()
    const texto = content.items
      .map((it) => ('str' in it ? it.str : ''))
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
    paginas.push({ pagina: i, texto })
  }
  return paginas
}

export async function extrairTextoCompleto(data: ArrayBuffer): Promise<string> {
  const paginas = await extrairTextoPdf(data)
  return paginas.map((p) => p.texto).join('\n')
}
