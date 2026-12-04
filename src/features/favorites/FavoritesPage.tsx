import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Icon } from '@/shared/icons/registry'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Sheet } from '@/components/ui/Sheet'
import { Tabs } from '@/components/ui/Tabs'
import { Page } from '@/components/layout/Page'
import { EstablishmentCard } from '@/components/establishment/EstablishmentCard'
import { getEstablishment } from '@/mocks/data'
import { haversineKm } from '@/lib/geo'
import { useAuthStore } from '@/stores/authStore'
import { useFavoritesStore, type FavList } from '@/stores/favoritesStore'
import { useLocationStore } from '@/stores/locationStore'
import { toast } from '@/stores/toastStore'
import type { Establishment } from '@/types'

type Sort = 'recent' | 'rating' | 'alpha' | 'distance'

/** Fenêtre : choisir les listes auxquelles appartient un favori, ou en créer une. */
function AddToListSheet({ est, onClose }: { est: Establishment | null; onClose: () => void }) {
  const { t } = useTranslation()
  const { lists, toggleInList, createList } = useFavoritesStore()
  const [name, setName] = useState('')
  const create = () => {
    if (!name.trim() || !est) return
    const id = createList(name)
    toggleInList(id, est.id)
    setName('')
    toast(t('favorites.listCreated'))
  }
  return (
    <Sheet open={!!est} onClose={onClose} title={t('favorites.addToList')} maxWidth={440}>
      {est && (
        <div className="flex flex-col gap-4 pb-2">
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {est.name}
          </p>
          {lists.length === 0 && (
            <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
              {t('favorites.noListsYet')}
            </p>
          )}
          <ul className="flex flex-col gap-2">
            {lists.map((l) => {
              const inList = l.ids.includes(est.id)
              return (
                <li key={l.id}>
                  <label className="flex items-center gap-3 p-3 rounded-md cursor-pointer" style={{ backgroundColor: 'var(--bg-secondary)', border: `1px solid ${inList ? 'var(--accent-primary)' : 'var(--border-default)'}` }}>
                    <input type="checkbox" checked={inList} onChange={() => toggleInList(l.id, est.id)} className="w-4 h-4 accent-[#ffc300]" />
                    <span className="flex-1">{l.name}</span>
                    <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {l.ids.length}
                    </span>
                  </label>
                </li>
              )
            })}
          </ul>
          <form
            className="flex gap-2 items-end"
            onSubmit={(e) => {
              e.preventDefault()
              create()
            }}
          >
            <Input label={t('favorites.newList')} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder={t('favorites.listPlaceholder')} />
            <Button type="submit" variant="secondary" disabled={!name.trim()} className="shrink-0">
              {t('favorites.create')}
            </Button>
          </form>
        </div>
      )}
    </Sheet>
  )
}

function ListDetail({ list, onBack }: { list: FavList; onBack: () => void }) {
  const { t } = useTranslation()
  const { items, toggleInList, deleteList, renameList } = useFavoritesStore()
  const [picker, setPicker] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const [name, setName] = useState(list.name)
  const ests = list.ids.map((id) => getEstablishment(id)).filter((e): e is Establishment => !!e)
  const addable = items.map((i) => getEstablishment(i.id)).filter((e): e is Establishment => !!e && !list.ids.includes(e.id))

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label={t('common.back')} className="w-11 h-11 -ml-2 rounded-full flex items-center justify-center">
          <Icon name="action_back" size={24} />
        </button>
        <h2 className="font-display font-bold text-2xl flex-1 truncate">{list.name}</h2>
        <button type="button" onClick={() => setRenaming(true)} aria-label={t('favorites.rename')} className="w-10 h-10 rounded-full flex items-center justify-center">
          <Icon name="action_edit" size={20} />
        </button>
        <button
          type="button"
          onClick={() => {
            deleteList(list.id)
            toast(t('favorites.listDeleted'))
            onBack()
          }}
          aria-label={t('favorites.deleteList')}
          className="w-10 h-10 rounded-full flex items-center justify-center"
          style={{ color: 'var(--error)' }}
        >
          <Icon name="action_delete" size={20} />
        </button>
      </div>
      {ests.length === 0 ? (
        <EmptyState icon="action_list" title={t('favorites.listEmpty')} action={addable.length > 0 ? <Button onClick={() => setPicker(true)}>{t('favorites.addPlaces')}</Button> : undefined} />
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ests.map((e) => (
              <div key={e.id} className="relative">
                <EstablishmentCard est={e} />
                <button
                  type="button"
                  onClick={() => toggleInList(list.id, e.id)}
                  aria-label={t('favorites.removeFromList')}
                  className="absolute top-[60px] right-3 w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: 'rgba(0,0,0,0.45)', color: '#fff' }}
                >
                  <Icon name="action_close" size={18} />
                </button>
              </div>
            ))}
          </div>
          {addable.length > 0 && (
            <Button variant="secondary" className="self-start" iconLeft="action_plus" onClick={() => setPicker(true)}>
              {t('favorites.addPlaces')}
            </Button>
          )}
        </>
      )}

      <Sheet open={picker} onClose={() => setPicker(false)} title={t('favorites.addPlaces')} maxWidth={440}>
        <ul className="flex flex-col gap-2 pb-2">
          {addable.map((e) => (
            <li key={e.id}>
              <button
                type="button"
                className="w-full flex items-center gap-3 p-3 rounded-md text-left"
                style={{ backgroundColor: 'var(--bg-secondary)' }}
                onClick={() => {
                  toggleInList(list.id, e.id)
                  if (addable.length === 1) setPicker(false)
                }}
              >
                <Icon name="action_plus" size={18} color="var(--accent-primary)" />
                <span className="flex-1 truncate">{e.name}</span>
                <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                  {e.neighborhood}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Sheet>
      <Sheet
        open={renaming}
        onClose={() => setRenaming(false)}
        title={t('favorites.rename')}
        maxWidth={420}
        footer={
          <Button
            size="lg"
            className="w-full"
            disabled={!name.trim()}
            onClick={() => {
              renameList(list.id, name)
              setRenaming(false)
            }}
          >
            {t('common.save')}
          </Button>
        }
      >
        <Input label={t('favorites.listName')} value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
      </Sheet>
    </div>
  )
}

export function FavoritesPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { items, lists, createList } = useFavoritesStore()
  const position = useLocationStore((s) => s.position)
  const [tab, setTab] = useState<'all' | 'lists'>('all')
  const [sort, setSort] = useState<Sort>('recent')
  const [activeList, setActiveList] = useState<string | null>(null)
  const [addTo, setAddTo] = useState<Establishment | null>(null)
  const [newList, setNewList] = useState(false)
  const [listName, setListName] = useState('')

  const favorites = useMemo(() => {
    const ests = items.map((i) => ({ est: getEstablishment(i.id), at: i.addedAt })).filter((x): x is { est: Establishment; at: string } => !!x.est)
    if (sort === 'rating') ests.sort((a, b) => b.est.rating - a.est.rating)
    else if (sort === 'alpha') ests.sort((a, b) => a.est.name.localeCompare(b.est.name))
    else if (sort === 'distance' && position) ests.sort((a, b) => haversineKm(position, a.est) - haversineKm(position, b.est))
    return ests.map((x) => x.est)
  }, [items, sort, position])

  if (!user)
    return (
      <Page>
        <EmptyState
          icon="nav_favorite"
          title={t('guest.favoritesGate')}
          action={
            <div className="flex flex-col gap-2">
              <Button onClick={() => navigate('/signup')}>{t('guest.createAccount')}</Button>
              <Button variant="ghost" onClick={() => navigate('/login')}>
                {t('landing.login')}
              </Button>
            </div>
          }
        />
      </Page>
    )

  const current = lists.find((l) => l.id === activeList)
  if (tab === 'lists' && current) {
    return (
      <Page>
        <ListDetail list={current} onBack={() => setActiveList(null)} />
      </Page>
    )
  }

  return (
    <Page className="gap-5">
      <h1 className="font-display font-bold text-3xl">{t('nav.favorites')}</h1>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'all', label: `${t('favorites.all')} (${items.length})` },
          { id: 'lists', label: `${t('favorites.lists')} (${lists.length})` },
        ]}
      />

      {tab === 'all' ? (
        items.length === 0 ? (
          <EmptyState icon="nav_favorite" title={t('favorites.emptyTitle')} description={t('favorites.emptyBody')} action={<Button onClick={() => navigate('/results')}>{t('nav.explore')}</Button>} />
        ) : (
          <>
            <div className="w-52">
              <Select aria-label={t('results.sortBy')} value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="!h-11 text-sm">
                <option value="recent">{t('favorites.sort.recent')}</option>
                <option value="rating">{t('favorites.sort.rating')}</option>
                <option value="alpha">{t('favorites.sort.alpha')}</option>
                <option value="distance" disabled={!position}>
                  {t('favorites.sort.distance')}
                </option>
              </Select>
            </div>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {favorites.map((e) => (
                <div key={e.id} className="relative">
                  <EstablishmentCard est={e} />
                  <button
                    type="button"
                    onClick={() => setAddTo(e)}
                    aria-label={t('favorites.addToList')}
                    className="absolute top-[60px] right-3 w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: 'rgba(0,0,0,0.45)', color: '#fff' }}
                  >
                    <Icon name="action_list_add" size={18} />
                  </button>
                </div>
              ))}
            </div>
          </>
        )
      ) : lists.length === 0 ? (
        <EmptyState icon="action_list" title={t('favorites.noListsTitle')} description={t('favorites.noListsBody')} action={<Button onClick={() => setNewList(true)}>{t('favorites.newList')}</Button>} />
      ) : (
        <div className="flex flex-col gap-3 max-w-xl">
          {lists.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveList(l.id)}
              className="card p-4 flex items-center gap-3 text-left"
            >
              <Icon name="action_list" size={22} color="var(--accent-primary)" />
              <span className="flex-1 min-w-0">
                <span className="block font-display font-semibold truncate">{l.name}</span>
                <span className="block text-sm" style={{ color: 'var(--text-secondary)' }}>
                  {t('favorites.placesCount', { count: l.ids.length })}
                </span>
              </span>
              <Icon name="action_chevron_right" size={18} color="var(--text-tertiary)" />
            </button>
          ))}
          <Button variant="secondary" iconLeft="action_plus" className="self-start" onClick={() => setNewList(true)}>
            {t('favorites.newList')}
          </Button>
        </div>
      )}

      <AddToListSheet est={addTo} onClose={() => setAddTo(null)} />
      <Sheet
        open={newList}
        onClose={() => setNewList(false)}
        title={t('favorites.newList')}
        maxWidth={420}
        footer={
          <Button
            size="lg"
            className="w-full"
            disabled={!listName.trim()}
            onClick={() => {
              const id = createList(listName)
              setListName('')
              setNewList(false)
              setActiveList(id)
              toast(t('favorites.listCreated'))
            }}
          >
            {t('favorites.create')}
          </Button>
        }
      >
        <Input label={t('favorites.listName')} value={listName} onChange={(e) => setListName(e.target.value)} maxLength={40} placeholder={t('favorites.listPlaceholder')} autoFocus />
      </Sheet>
    </Page>
  )
}
