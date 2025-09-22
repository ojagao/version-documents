import {
  Button,
  Container,
  render,
  VerticalSpace,
  Textbox,
  Text,
  Tabs,
  TabsOption
} from '@create-figma-plugin/ui'
import { emit, on } from '@create-figma-plugin/utilities'
import { h } from 'preact'
import { useCallback, useEffect, useState } from 'preact/hooks'

import styles from './styles.css'
import { 
  Comment, 
  Document, 
  SaveDocumentHandler, 
  LoadDocumentHandler,
  GetUserHandler,
  DocumentLoadedHandler,
  UserInfoHandler
} from './types'

function Plugin() {
  const [activeTab, setActiveTab] = useState<'operation' | 'design' | 'development'>('operation')
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState('')
  const [currentUser, setCurrentUser] = useState('Anonymous')
  const [currentNodeId, setCurrentNodeId] = useState('')

  const tabOptions: TabsOption[] = [
    { value: 'operation', children: '運用' },
    { value: 'design', children: 'デザイン' },
    { value: 'development', children: '開発' }
  ]

  // 現在のタブのコメントをフィルタリング
  const filteredComments = comments.filter(comment => comment.category === activeTab)

  // コメント追加
  const handleAddComment = useCallback(() => {
    if (newComment.trim()) {
      const comment: Comment = {
        id: Date.now().toString(),
        author: currentUser,
        content: newComment.trim(),
        timestamp: Date.now(),
        category: activeTab
      }
      
      const updatedComments = [...comments, comment]
      setComments(updatedComments)
      
      // データを保存
      const document: Document = {
        id: Date.now().toString(),
        nodeId: currentNodeId,
        comments: updatedComments
      }
      emit<SaveDocumentHandler>('SAVE_DOCUMENT', document)
      
      setNewComment('')
    }
  }, [newComment, currentUser, activeTab, comments, currentNodeId])

  // コメント削除
  const handleDeleteComment = useCallback((commentId: string) => {
    const updatedComments = comments.filter(comment => comment.id !== commentId)
    setComments(updatedComments)
    
    // データを保存
    const document: Document = {
      id: Date.now().toString(),
      nodeId: currentNodeId,
      comments: updatedComments
    }
    emit<SaveDocumentHandler>('SAVE_DOCUMENT', document)
  }, [comments, currentNodeId])

  // 日時フォーマット
  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString('ja-JP')
  }

  // 初期化処理
  useEffect(() => {
    // ユーザー情報を取得
    emit<GetUserHandler>('GET_USER')
    
    // ドキュメント読み込み完了時の処理
    const unsubscribeDocumentLoaded = on<DocumentLoadedHandler>('DOCUMENT_LOADED', (document: Document | null) => {
      if (document) {
        setComments(document.comments)
      } else {
        setComments([])
      }
    })

    // ユーザー情報受信時の処理
    const unsubscribeUserInfo = on<UserInfoHandler>('USER_INFO', (user: { name: string }) => {
      setCurrentUser(user.name)
    })

    // メインプロセスからの初期メッセージを受信
    const handleMessage = (event: MessageEvent) => {
      if (event.data.pluginMessage?.type === 'INITIAL_LOAD') {
        const nodeId = event.data.pluginMessage.nodeId
        setCurrentNodeId(nodeId)
        emit<LoadDocumentHandler>('LOAD_DOCUMENT', nodeId)
      }
    }
    window.addEventListener('message', handleMessage)

    return () => {
      unsubscribeDocumentLoaded()
      unsubscribeUserInfo()
      window.removeEventListener('message', handleMessage)
    }
  }, [])

  return (
    <Container space="medium">
      <VerticalSpace space="small" />
      
      <Text>
        Version Documents
      </Text>
      
      <VerticalSpace space="medium" />
      
      <Tabs 
        options={tabOptions} 
        value={activeTab} 
        onValueChange={setActiveTab}
      />
      
      <VerticalSpace space="medium" />
      
      {/* コメント追加エリア */}
      <div class={styles.addCommentSection}>
        <Textbox
          placeholder={`${tabOptions.find(tab => tab.value === activeTab)?.children}に関するコメントを入力...`}
          value={newComment}
          onValueInput={setNewComment}
          variant="border"
        />
        <VerticalSpace space="small" />
        <Button 
          fullWidth 
          onClick={handleAddComment}
          disabled={!newComment.trim()}
        >
          コメントを追加
        </Button>
      </div>
      
      <VerticalSpace space="medium" />
      
      {/* コメント一覧 */}
      <div class={styles.commentsContainer}>
        {filteredComments.length === 0 ? (
          <Text>
            {tabOptions.find(tab => tab.value === activeTab)?.children}に関するコメントはまだありません。
          </Text>
        ) : (
          filteredComments.map((comment) => (
            <div key={comment.id} class={styles.commentItem}>
              <div class={styles.commentHeader}>
                <Text weight="medium">{comment.author}</Text>
                <Text size="small">{formatDate(comment.timestamp)}</Text>
              </div>
              <VerticalSpace space="extraSmall" />
              <Text>{comment.content}</Text>
              <VerticalSpace space="small" />
              <Button 
                size="small" 
                onClick={() => handleDeleteComment(comment.id)}
                variant="secondary"
              >
                削除
              </Button>
            </div>
          ))
        )}
      </div>
      
      <VerticalSpace space="small" />
    </Container>
  )
}

export default render(Plugin)
