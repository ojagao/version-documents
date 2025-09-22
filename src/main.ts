import { emit, once, showUI } from '@create-figma-plugin/utilities'

import { 
  SaveDocumentHandler, 
  LoadDocumentHandler, 
  GetUserHandler,
  Document,
  DocumentLoadedHandler,
  UserInfoHandler
} from './types'

const STORAGE_KEY = 'version-documents-data'

export default function () {
  // データ保存処理
  once<SaveDocumentHandler>('SAVE_DOCUMENT', async function (document: Document) {
    try {
      const existingData = await figma.clientStorage.getAsync(STORAGE_KEY) || {}
      existingData[document.nodeId] = document
      await figma.clientStorage.setAsync(STORAGE_KEY, existingData)
      console.log('Document saved successfully')
    } catch (error) {
      console.error('Failed to save document:', error)
    }
  })

  // データ読み込み処理
  once<LoadDocumentHandler>('LOAD_DOCUMENT', async function (nodeId: string) {
    try {
      const data = await figma.clientStorage.getAsync(STORAGE_KEY) || {}
      const document = data[nodeId] || null
      emit<DocumentLoadedHandler>('DOCUMENT_LOADED', document)
    } catch (error) {
      console.error('Failed to load document:', error)
      emit<DocumentLoadedHandler>('DOCUMENT_LOADED', null)
    }
  })

  // ユーザー情報取得
  once<GetUserHandler>('GET_USER', function () {
    const user = figma.currentUser
    emit<UserInfoHandler>('USER_INFO', { name: user?.name || 'Anonymous' })
  })

  // 現在選択されているノードのIDを取得
  const getCurrentNodeId = () => {
    const selection = figma.currentPage.selection
    return selection.length > 0 ? selection[0].id : figma.currentPage.id
  }

  // プラグイン起動時に現在のノードのドキュメントを読み込み
  const currentNodeId = getCurrentNodeId()
  setTimeout(() => {
    figma.ui.postMessage({ type: 'INITIAL_LOAD', nodeId: currentNodeId })
  }, 100)

  showUI({ height: 500, width: 400 })
}
