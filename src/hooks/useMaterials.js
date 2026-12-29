import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as materialApi from '@/api/materialApi'
import { saveFile } from '@/lib/download'

/** The classes a teacher teaches or a student attends. */
export function useMyClasses() {
  return useQuery({ queryKey: ['classes', 'mine'], queryFn: materialApi.getMyClasses })
}

export function useMaterials(params) {
  return useQuery({
    queryKey: ['materials', params.classId, params],
    queryFn: () => materialApi.findMaterials(params),
    // Keeps the old page while the next one loads, but never shows one class's files as another's.
    placeholderData: (previous, query) => (query?.queryKey[1] === params.classId ? keepPreviousData(previous) : undefined),
  })
}

function useChange(mutationFn) {
  const queryClient = useQueryClient()
  return useMutation({ mutationFn, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['materials'] }) })
}

export const useSaveMaterial = () => useChange((values) => (values.id ? materialApi.updateMaterial(values) : materialApi.addMaterial(values)))
export const useDeleteMaterial = () => useChange(materialApi.deleteMaterial)

export function useDownloadMaterial() {
  return useMutation({ mutationFn: async ({ id, fileName }) => saveFile(await materialApi.downloadMaterial(id), fileName) })
}
