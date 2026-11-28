import React, { useEffect, useState } from 'react'
import {
  BookOpen,
  Calendar,
  Eye,
  Flag,
  Gamepad2,
  Heart,
  Hourglass,
  CircleCheck,
  Image,
  Globe,
  Pencil,
  Plus,
  Route,
  Skull,
  Star,
  StickyNote,
  Trash2,
  Trophy
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Card,
  CardFooter,
} from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty"
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { toast } from '@/components/ui/toast'
import { useAuth } from '@/context/AuthContext'
import {
  changeStatusAPI,
  createEntryAPI,
  createTimelineAPI,
  editEntryAPI,
  getAllEntriesAPI,
  getTimelineGameAPI,
  getTimelinesAPI,
  removeEntryAPI,
  getPublicEntriesAPI
} from '@/services/allAPI'
import { Switch } from '@/components/ui/switch'

const statuses = [
  { value: "tracking", icon: Eye },
  { value: "backlog", icon: Hourglass },
  { value: "completed", icon: CircleCheck }
]

const entryTypes = {
  milestone: { label: "Milestone", icon: <Flag size={16} className='text-blue-500' /> },
  note: { label: "Note", icon: <StickyNote size={16} className='text-green-500' /> },
  memory: { label: "Memorable moment", icon: <Heart size={16} className='text-pink-500' /> },
  review: { label: "Review", icon: <Star size={16} className='text-yellow-500' /> },
  achievement: { label: "Achievement", icon: <Trophy size={16} className='text-amber-500' /> },
  boss: { label: "Boss", icon: <Skull size={16} className='text-red-500' /> }
}

const emptyForm = { type: "", title: "", date: "", content: "", rating: "", attempts: "", isPublic: false }

function Timeline() {

  const [game, setGame] = useState(null)
  const [timelines, setTimelines] = useState([])
  const [entries, setEntries] = useState([])
  const [timelineLoading, setTimelineLoading] = useState(false)
  const [entryLoading, setEntryLoading] = useState(false)
  const [view, setView] = useState("timeline")
  const [publicEntries, setPublicEntries] = useState([])
  const [publicLoading, setPublicLoading] = useState(false)

  const [timelineName, setTimelineName] = useState("")
  const [timelineOpen, setTimelineOpen] = useState(false)

  const [form, setForm] = useState(emptyForm)
  const [formOpen, setFormOpen] = useState(false)
  const [editedEntry, setEditedEntry] = useState(null)
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [deletedEntry, setdeletedEntry] = useState(null)
  const [saving, setSaving] = useState(false)

  const [files, setFiles] = useState([])
  const [savedImages, setSavedImages] = useState([])

  const { id } = useParams()
  const { loggedIn, authLoading } = useAuth()

  const [searchParams, setSearchParams] = useSearchParams()
  const typeFilter = searchParams.get("type") || "all"
  const selectedTimeline = timelines.find((timeline) => timeline._id === searchParams.get("timeline")) || timelines[0]

  useEffect(() => {
    if (authLoading) return
    if (loggedIn) {
      getGame()
      getTimelines()
    } else {
      setGame(null)
      setTimelines([])
    }
  }, [loggedIn, authLoading, id])

  useEffect(() => {
    if (selectedTimeline) getEntries()
    else setEntries([])
  }, [selectedTimeline?._id])

  const getGame = async () => {
    try {
      setGame(await getTimelineGameAPI(id))
    } catch (error) {
      toast.add({
        title: 'Error',
        description: "Failed to get game",
        type: 'error'
      })
    }
  }

  const getTimelines = async () => {
    try {
      setTimelineLoading(true)
      setTimelines(await getTimelinesAPI(id))
    } catch (error) {
      toast.add({
        title: 'Error',
        description: "Failed to get timelines",
        type: 'error'
      })
    } finally {
      setTimelineLoading(false)
    }
  }

  const createTimeline = async () => {
    if (!timelineName) {
      toast.add({
        title: 'Error',
        description: "Timeline name is required",
        type: 'error'
      })
      return
    }

    try {
      await createTimelineAPI(id, timelineName)
      setTimelineName("")
      setTimelineOpen(false)
      toast.add({
        title: 'Success',
        description: "Timeline created",
        type: 'success'
      })
      getTimelines()
    } catch (error) {
      toast.add({
        title: 'Error',
        description: "Failed to create timeline",
        type: 'error'
      })
    }
  }

  const getEntries = async () => {
    try {
      setEntryLoading(true)
      setEntries(await getAllEntriesAPI(selectedTimeline._id))
    } catch (error) {
      toast.add({
        title: 'Error',
        description: "Failed to get entries",
        type: 'error'
      })
    } finally {
      setEntryLoading(false)
    }
  }

  const getPublicEntries = async () => {
    try {
      setPublicLoading(true)
      setPublicEntries(await getPublicEntriesAPI(game.gameId))
    } catch (error) {
      console.log(error)
      toast.add({
        title: 'Error',
        description: "Failed to get public entries",
        type: 'error'
      })
    } finally {
      setPublicLoading(false)
    }
  }

  useEffect(() => {
    if (view === "public" && game) getPublicEntries()
  }, [view, game?.gameId])

  const changeStatus = async (status) => {
    try {
      await changeStatusAPI(id, status)
      setGame({ ...game, status })
    } catch (error) {
      toast.add({
        title: 'Error',
        description: "Failed to change status",
        type: 'error'
      })
    }
  }

  const openCreate = () => {
    setEditedEntry(null)
    setForm(emptyForm)
    setFormOpen(true)
    setFiles([])
    setSavedImages([])
  }

  const openEdit = (entry) => {
    setEditedEntry(entry)
    setForm({
      type: entry.type,
      title: entry.title,
      date: entry.date.slice(0, 10),
      content: entry.content || "",
      rating: entry.rating || "",
      attempts: entry.attempts || "",
      isPublic: entry.isPublic || false
    })
    setSelectedEntry(null)
    setFormOpen(true)
    setFiles([])
    setSavedImages(entry.images || [])
  }

  const saveEntry = async () => {
    if (!form.title || !form.date) {
      toast.add({
        title: 'Error',
        description: "Title and Date required",
        type: 'error'
      })
      return
    }
    if (form.type === "review" && (form.rating < 1 || form.rating > 10)) {
      toast.add({
        title: 'Error',
        description: "Rating must be between 1 and 10",
        type: 'error'
      })
      return
    }

    const data = new FormData()
    data.append('gameId', game.gameId)
    data.append('type', form.type)
    data.append('title', form.title)
    data.append('content', form.content)
    data.append('date', form.date)
    data.append('isPublic', form.isPublic)
    if (form.type === "review") data.append('rating', form.rating)
    if (form.type === "boss") data.append('attempts', form.attempts)
    data.append('savedImages', JSON.stringify(savedImages.map((img) => img.publicId)))
    files.forEach((file) => data.append('images', file))

    try {
      setSaving(true)
      if (editedEntry) await editEntryAPI(editedEntry._id, data)
      else await createEntryAPI(selectedTimeline._id, data)

      toast.add({
        title: 'Success',
        description: editedEntry ? 'Entry updated' : 'Entry created',
        type: 'success'
      })
      setFormOpen(false)
      getEntries()
      getTimelines()
    } catch (error) {
      toast.add({
        title: 'Error',
        description: "Failed to save entry",
        type: 'error'
      })
    } finally {
      setSaving(false)
    }
  }

  const deleteEntry = async () => {
    try {
      setSaving(true)
      await removeEntryAPI(deletedEntry._id)
      toast.add({
        title: 'Success',
        description: 'Entry deleted',
        type: 'success'
      })
      setdeletedEntry(null)
      getEntries()
      getTimelines()
    } catch (error) {
      toast.add({
        title: 'Error',
        description: "Failed to delete entry",
        type: 'error'
      })
    } finally {
      setSaving(false)
    }
  }

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams)
    if (value) params.set(key, value)
    else params.delete(key)
    setSearchParams(params)
  }

  const matchesFilter = (entry) =>
    typeFilter === "all" ||
    (typeFilter === "images" && entry.images?.length > 0) ||
    entry.type === typeFilter

  const filteredEntries = entries
    .filter(matchesFilter)
    .sort((a, b) => new Date(a.date) - new Date(b.date))

  const filteredPublicEntries = publicEntries.filter(matchesFilter)

  const groupedEntries = Object.groupBy(filteredEntries, (entry) =>
    new Date(entry.date).toLocaleDateString('en', { month: 'long', year: 'numeric' })
  )

  return (
    <>
      <Breadcrumb className='m-2'>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link to={'/'} />}>
              Home
            </BreadcrumbLink>
          </BreadcrumbItem>

          <BreadcrumbSeparator />

          <BreadcrumbItem>
            <BreadcrumbLink render={<Link to={'/journal'} />}>
              Journal
            </BreadcrumbLink>
          </BreadcrumbItem>

          <BreadcrumbSeparator />

          <BreadcrumbItem>
            {game ?
              <BreadcrumbPage>{game.name}</BreadcrumbPage>
              :
              <Skeleton className='h-4 w-24' />
            }
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <div className='flex flex-col lg:flex-row gap-5 mx-5 my-4'>

        {/* sidebar */}
        <div className='flex flex-col gap-4 md:w-72'>
          <Card className='p-4 bg-background'>
            {game ?
              <>
                <div className='flex items-center gap-3'>
                  {game.coverImage ?
                    <img src={game.coverImage} alt={game.name} className='size-14 rounded-xl border object-cover' />
                    :
                    <div className='p-3 rounded-xl border'>
                      <Gamepad2 size='24' className='text-blue-500' />
                    </div>
                  }

                  <h1 className='text-2xl font-bold'>{game.name}</h1>
                </div>

                <Select value={game.status} onValueChange={changeStatus}>
                  <SelectTrigger className='w-full capitalize'>
                    <SelectValue />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectGroup>
                      {statuses.map(({ value, icon: Icon }) => (
                        <SelectItem key={value} value={value} className='capitalize'>
                          <Icon />
                          {value}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </>
              :
              <>
                <div className='flex items-center gap-3'>
                  <Skeleton className='size-14 rounded-xl' />
                  <Skeleton className='h-8 w-40' />
                </div>
                <Skeleton className='h-9 w-full' />
              </>
            }
          </Card>

          <Card className='flex flex-col gap-0 p-0 overflow-hidden bg-background'>
            <div className='flex items-center justify-between p-3'>
              <h2 className='flex items-center gap-2 text-sm font-semibold'>
                <Route size='16' />
                Timelines
              </h2>

              <Button size='icon-sm' variant='ghost' onClick={() => setTimelineOpen(true)}>
                <Plus />
              </Button>
            </div>

            <Separator />

            <div className='flex flex-col gap-1 p-2 max-h-[50vh] overflow-y-auto'>
              {timelineLoading ?
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className='h-10 w-full' />
                ))
                : timelines.length > 0 ?
                  timelines.map((timeline) => (
                    <Button key={timeline._id} variant={timeline._id === selectedTimeline?._id ? "secondary" : "ghost"} onClick={() => updateParam("timeline", timeline._id)}>
                      {timeline.name}
                    </Button>
                  ))
                  :
                  <p className='p-2 text-sm text-muted-foreground'>
                    No timelines yet
                  </p>
              }
            </div>
          </Card>

          <Button variant='outline' className='lg:hidden' onClick={() => setTimelineOpen(true)}>
            <Plus />
            New timeline
          </Button>
        </div>

        <div className='flex-1'>
          {!timelineLoading && !selectedTimeline ?
            <Empty className='h-100'>
              <EmptyHeader>
                <EmptyMedia>
                  <Route size={50} />
                </EmptyMedia>

                <EmptyTitle className='text-3xl'>
                  No timelines yet
                </EmptyTitle>

                <EmptyDescription className='text-xl'>
                  Create a timeline to start journaling
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
            :
            <>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <div>
                  {selectedTimeline ?
                    <>
                      <h2 className='text-2xl font-bold'>{selectedTimeline.name}</h2>
                      <p className='text-sm text-muted-foreground'>
                        {entries.length} entries
                      </p>
                    </>
                    :
                    <>
                      <Skeleton className='h-7 w-40 mb-2' />
                      <Skeleton className='h-4 w-24' />
                    </>
                  }
                </div>

                <div className='flex items-center gap-2 md:gap-3'>
                  <div className='flex items-center gap-1 p-1 rounded-md border bg-background'>
                    <Button
                      size='sm'
                      variant={view === "timeline" ? "secondary" : "ghost"}
                      onClick={() => setView("timeline")}
                    >
                      <Route />
                      <span className='hidden sm:inline'>Timeline</span>
                    </Button>

                    <Button
                      size='sm'
                      variant={view === "public" ? "secondary" : "ghost"}
                      onClick={() => setView("public")}
                    >
                      <Globe />
                      <span className='hidden sm:inline'>Public</span>
                    </Button>
                  </div>

                  <Button
                    className='bg-blue-900 hover:bg-blue-900/80'
                    disabled={!selectedTimeline}
                    onClick={openCreate}
                  >
                    <Plus />
                    <span className='hidden sm:inline'>Add entry</span>
                  </Button>
                </div>
              </div>

              {/* filters */}
              <div className='flex items-center gap-2 mt-5 pb-1 overflow-x-auto'>
                <Button
                  size='sm'
                  variant={typeFilter === "all" ? "default" : "outline"}
                  className='rounded-full'
                  onClick={() => updateParam("type", "")}
                >
                  All
                </Button>

                <Button
                  size='sm'
                  variant={typeFilter === "images" ? "default" : "outline"}
                  className='rounded-full'
                  onClick={() => updateParam("type", "images")}
                >
                  <Image />
                  Images
                </Button>

                {Object.keys(entryTypes).map((value) => (
                  <Button
                    key={value}
                    size='sm'
                    variant={typeFilter === value ? "default" : "outline"}
                    className='rounded-full'
                    onClick={() => updateParam("type", value)}
                  >
                    {entryTypes[value].icon}
                    {entryTypes[value].label}
                  </Button>
                ))}
              </div>

              <Separator className='my-4' />

              {/* timeline view */}
              {view === "timeline" && (
                entryLoading ?
                  <div className='ml-3 mt-5 border-l'>
                    {Array.from({ length: 3 }).map((_, i) => (
                      <div key={i} className='relative pl-8 pb-6'>
                        <Skeleton className='h-14 w-full' />
                      </div>
                    ))}
                  </div>
                  : filteredEntries.length > 0 ?
                    <div className='ml-3 mt-5 border-l'>
                      {Object.entries(groupedEntries).map(([month, entries]) => (
                        <div key={month}>
                          <h3 className='flex items-center gap-2 -ml-3 mb-4 text-lg font-bold'>
                            <Calendar size='20' className='bg-background' />
                            {month}
                          </h3>

                          {entries.map((entry) => (
                            <div key={entry._id} className='relative pl-8 pb-6'>
                              <div className='absolute -left-4 top-3 p-2 rounded-full border bg-background'>
                                {entryTypes[entry.type].icon}
                              </div>

                              <Card
                                className='p-0 gap-0 bg-background cursor-pointer hover:bg-accent'
                                onClick={() => setSelectedEntry(entry)}
                              >
                                <CardFooter className='flex items-center justify-between gap-2 p-3'>
                                  <div>
                                    <h4 className='font-semibold'>{entry.title}</h4>
                                    <span className='text-xs text-muted-foreground'>
                                      {new Date(entry.date).toLocaleDateString()}
                                    </span>
                                  </div>

                                  <div className='flex items-center gap-2'>
                                    {entry.images?.length > 0 && <Image size='16' className='text-muted-foreground' />}
                                    <Badge variant='outline'>{entryTypes[entry.type].label}</Badge>
                                  </div>
                                </CardFooter>
                              </Card>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                    :
                    <Empty className='h-100'>
                      <EmptyHeader>
                        <EmptyMedia>
                          <BookOpen size={50} />
                        </EmptyMedia>

                        <EmptyTitle className='text-3xl'>
                          {entries.length === 0 ? "No entries yet" : "No entries found"}
                        </EmptyTitle>

                        <EmptyDescription className='text-xl'>
                          {entries.length === 0
                            ? "Add your first memory to start this timeline"
                            : "Nothing matches this filter"}
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
              )}

              {/* public notes view */}
              {view === "public" && (
                publicLoading ?
                  <div className='grid gap-4'>
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className='h-28 w-full' />
                    ))}
                  </div>
                  : filteredPublicEntries.length > 0 ?
                    <div className='grid gap-4'>
                      {filteredPublicEntries.map((entry) => (
                        <Card
                          key={entry._id}
                          className='p-4 gap-3 bg-background cursor-pointer hover:bg-accent'
                          onClick={() => setSelectedEntry(entry)}
                        >
                          <div className='flex items-center justify-between gap-2'>
                            <div className='flex items-center gap-2'>
                              {entry.userId?.picture ? (
                                <img
                                  src={entry.userId.picture}
                                  alt={entry.userId.username}
                                  className='size-9 rounded-full object-cover'
                                />
                              ) : (
                                <div className='size-9 rounded-full bg-muted flex items-center justify-center'>
                                  <span className='text-sm font-semibold'>
                                    {entry.userId?.username?.[0]?.toUpperCase() || "?"}
                                  </span>
                                </div>
                              )}

                              <div>
                                <p className='text-sm font-semibold'>
                                  {entry.userId?.username || "Unknown user"}
                                </p>
                                <span className='text-xs text-muted-foreground'>
                                  {new Date(entry.date).toLocaleDateString()}
                                </span>
                              </div>
                            </div>

                            <Badge variant='outline'>
                              {entryTypes[entry.type].label}
                            </Badge>
                          </div>

                          <h4 className='font-semibold'>{entry.title}</h4>

                          {entry.content && (
                            <p className='text-sm line-clamp-3'>
                              {entry.content}
                            </p>
                          )}

                          {entry.images?.length > 0 && (
                            <div className='flex gap-2 overflow-x-auto'>
                              {entry.images.map((image) => (
                                <img
                                  key={image.publicId}
                                  src={image.url}
                                  alt={entry.title}
                                  className='size-20 rounded-md object-cover'
                                />
                              ))}
                            </div>
                          )}
                        </Card>
                      ))}
                    </div>
                    :
                    <Empty className='h-100'>
                      <EmptyHeader>
                        <EmptyMedia>
                          <Globe size={50} />
                        </EmptyMedia>
                        <EmptyTitle className='text-3xl'>No public notes</EmptyTitle>
                        <EmptyDescription className='text-xl'>
                          {publicEntries.length === 0
                            ? "No one has shared an entry for this game yet"
                            : "Nothing matches this filter"}
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
              )}
            </>
          }
        </div>
      </div>

      {/* new timeline dialog */}
      <Dialog open={timelineOpen} onOpenChange={setTimelineOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>New timeline</DialogTitle>
            <DialogDescription>
              Add a timeline to {game?.name}
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-2'>
            <Label htmlFor="timeline-name">Name</Label>
            <Input
              id="timeline-name"
              placeholder="Enter timeline name"
              value={timelineName}
              onChange={(e) => setTimelineName(e.target.value)}
            />
          </div>

          <DialogFooter>
            <Button className='bg-blue-900 hover:bg-blue-900/80' onClick={createTimeline}>
              Create timeline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* entry form dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editedEntry ? 'Edit entry' : 'New entry'}</DialogTitle>
            <DialogDescription>
              {selectedTimeline?.name}
            </DialogDescription>
          </DialogHeader>

          <div className='grid gap-4'>
            <div className='grid gap-2'>
              <Label>Type</Label>
              <Select value={form.type} onValueChange={(type) => setForm({ ...form, type })}>
                <SelectTrigger className='w-full'>
                  <SelectValue />
                </SelectTrigger>

                <SelectContent>
                  <SelectGroup>
                    {Object.entries(entryTypes).map(([value, { label, icon }]) => (
                      <SelectItem key={value} value={value}>
                        {icon}
                        {label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className='grid gap-2'>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Enter title"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>

            <div className='grid gap-2'>
              <Label htmlFor="date">Date</Label>
              <Input
                id="date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>

            {form.type === "review" && (
              <div className='grid gap-2'>
                <Label htmlFor="rating">Rating (1-10)</Label>
                <Input
                  id="rating"
                  type="number"
                  min="1"
                  max="10"
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: e.target.value })}
                />
              </div>
            )}

            {form.type === "boss" && (
              <div className='grid gap-2'>
                <Label htmlFor="attempts">Attempts</Label>
                <Input
                  id="attempts"
                  type="number"
                  min="1"
                  value={form.attempts}
                  onChange={(e) => setForm({ ...form, attempts: e.target.value })}
                />
              </div>
            )}

            <div className='grid gap-2'>
              <Label htmlFor="content">Content</Label>
              <Textarea
                id="content"
                placeholder="Write something..."
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
            </div>

            <div className='flex items-center justify-between'>
              <Label htmlFor="isPublic">Make public</Label>
              <Switch
                id="isPublic"
                checked={form.isPublic}
                onCheckedChange={(isPublic) => setForm({ ...form, isPublic })}
              />
            </div>

            <div className='grid gap-2'>
              <Label htmlFor="images">Images</Label>
              {savedImages.length > 0 && (
                <div className='flex flex-wrap gap-2'>
                  {savedImages.map((img) => (
                    <div key={img.publicId} className='relative'>
                      <img src={img.url} alt='' className='size-16 rounded-md object-cover border' />
                      <button
                        type='button'
                        className='absolute -top-1 -right-1 rounded-full bg-destructive text-white size-5 text-xs'
                        onClick={() => setSavedImages(savedImages.filter((i) => i.publicId !== img.publicId))}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <Input id="images" type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files))} />
            </div>
          </div>

          <DialogFooter>
            <Button
              className='bg-blue-900 hover:bg-blue-900/80'
              onClick={saveEntry}
              disabled={saving}
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* entry details dialog */}
      <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
        <DialogContent className='w-auto! max-w-[60vw]! h-auto! max-h-[60vh]! overflow-y-auto'>
          {selectedEntry && (
            <>
              <DialogHeader>
                <DialogTitle className='text-2xl font-bold'>
                  {selectedEntry.title}
                </DialogTitle>

                <DialogDescription className='text-base'>
                  {entryTypes[selectedEntry.type].label} · {new Date(selectedEntry.date).toLocaleDateString()}
                </DialogDescription>
              </DialogHeader>

              {selectedEntry.images?.map((image) => (
                <img
                  key={image.publicId}
                  src={image.url}
                  alt={selectedEntry.title}
                  className='w-full max-h-100 object-contain rounded-lg'
                />
              ))}

              <p className='text-base'>
                {selectedEntry.content}
              </p>

              <div className='flex items-center gap-4'>
                {selectedEntry.rating && (
                  <Badge variant='secondary' className='text-sm px-3 py-1'>
                    <Star size={16} className='text-yellow-500' />
                    {selectedEntry.rating}/10
                  </Badge>
                )}

                {selectedEntry.attempts && (
                  <Badge variant='secondary' className='text-sm px-3 py-1'>
                    <Skull size={16} className='text-red-500' />
                    Defeated in {selectedEntry.attempts} attempts
                  </Badge>
                )}
              </div>

              {view !== 'public' && (
                <DialogFooter className='gap-2'>
                  <Button variant='outline' size='lg' onClick={() => openEdit(selectedEntry)}>
                    <Pencil />
                    Edit
                  </Button>

                  <Button
                    variant='destructive'
                    size='lg'
                    onClick={() => {
                      setdeletedEntry(selectedEntry)
                      setSelectedEntry(null)
                    }}
                  >
                    <Trash2 />
                    Delete
                  </Button>
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* delete dialog */}
      <Dialog open={!!deletedEntry} onOpenChange={() => setdeletedEntry(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete entry?</DialogTitle>
            <DialogDescription>
              "{deletedEntry?.title}" will be permanently deleted.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button variant='outline' onClick={() => setdeletedEntry(null)}>
              Cancel
            </Button>

            <Button variant='destructive' onClick={deleteEntry} disabled={saving}>
              <Trash2 />
              {saving ? 'Deleting...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export default Timeline