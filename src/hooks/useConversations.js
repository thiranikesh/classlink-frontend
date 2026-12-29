import { keepPreviousData, useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as conversationApi from '@/api/conversationApi'

const SECOND = 1000

/** New messages appear by themselves. The browser stops asking while the page is hidden. */
export function useConversations(params) {
  return useQuery({ queryKey: ['conversations', 'list', params], queryFn: () => conversationApi.findConversations(params), placeholderData: keepPreviousData, refetchInterval: 15 * SECOND })
}

/** The number in the menu. */
export function useUnreadMessages(enabled) {
  return useQuery({ queryKey: ['conversations', 'unread'], queryFn: conversationApi.getUnread, enabled, refetchInterval: 30 * SECOND }).data?.unread ?? 0
}

export function useContacts(params) {
  return useQuery({ queryKey: ['conversations', 'contacts', params], queryFn: () => conversationApi.findContacts(params) })
}

/** For an owner every request is recorded, so there is exactly one each time they open a conversation or ask for more. */
export function useMessages(id, isOwner) {
  const once = { staleTime: Infinity, gcTime: 0, refetchOnMount: 'always', refetchOnWindowFocus: false, refetchOnReconnect: false, retry: false }
  return useInfiniteQuery({
    queryKey: ['conversations', 'one', String(id)],
    queryFn: ({ pageParam }) => conversationApi.getMessages({ id, before: pageParam }),
    initialPageParam: undefined,
    getNextPageParam: (page) => (page.hasEarlier ? page.messages[0].id : undefined),
    ...(isOwner ? once : { refetchInterval: 10 * SECOND }),
  })
}

function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSettled: () => queryClient.invalidateQueries({ queryKey: ['conversations'] }) })
}

export const useSendMessage = () => useChange(conversationApi.sendMessage)
export const useStartConversation = () => useChange(conversationApi.startConversation)
export const useMarkRead = () => useChange(conversationApi.markRead)
