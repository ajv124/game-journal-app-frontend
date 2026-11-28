import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Skeleton } from "@/components/ui/skeleton"
import { toast } from '@/components/ui/toast'
import { updateUserAPI } from '@/services/allAPI'
import { Pencil, Save, X } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

function Profile() {
  const { user, setUser, loggedIn, authLoading } = useAuth()

  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ username: '', email: '' })
  const [file, setFile] = useState(null)

  useEffect(() => {
    if (user) {
      setForm({
        username: user.username || '',
        email: user.email || ''
      })
    }
  }, [user])

  const preview = file ? URL.createObjectURL(file) : user?.picture

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleCancel = () => {
    setForm({
      username: user.username || '',
      email: user.email || ''
    })
    setFile(null)
    setIsEditing(false)
  }

  const handleSave = async () => {
    if (!form.username.trim() || !form.email.trim()) {
      toast.add({
        title: 'Missing details',
        description: 'Username and email are required',
        type: 'warning'
      })
      return
    }

    const data = new FormData()
    data.append('username', form.username)
    data.append('email', form.email)
    if (file) data.append('picture', file)

    try {
      setSaving(true)
      const response = await updateUserAPI(data)
      setUser(response)
      setFile(null)

      toast.add({
        title: 'Saved',
        description: 'Profile updated successfully',
        type: 'success'
      })
      setIsEditing(false)
    } catch (error) {
      toast.add({
        title: 'Error',
        description: error.response?.data || 'Failed to update profile',
        type: 'error'
      })
    } finally {
      setSaving(false)
    }
  }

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
            <BreadcrumbPage>Profile</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {authLoading ? (
        <div className='mx-5 my-4'>
          <Card className='max-w-xl mx-auto bg-background'>
            <CardContent className='flex flex-col gap-4'>
              <Skeleton className="h-24 w-24 rounded-full mx-auto" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
          </Card>
        </div>
      ) : !loggedIn ? (
        <div className='mx-5 my-4 text-center text-muted-foreground'>
          Please <Link to='/login' className='underline'>login</Link> to view your profile.
        </div>
      ) : (
        <div className='mx-5 my-4'>
          <Card className='max-w-xl mx-auto bg-background'>
            <CardHeader className='flex flex-row items-center justify-between'>
              <CardTitle className='text-2xl'>My Profile</CardTitle>

              {!isEditing && (
                <Button variant='outline' onClick={() => setIsEditing(true)}>
                  <Pencil /> Edit
                </Button>
              )}
            </CardHeader>

            <CardContent className='flex flex-col gap-4'>
              {preview ? (
                <img
                  src={preview}
                  alt={user?.username}
                  className='h-24 w-24 rounded-full object-cover mx-auto'
                />
              ) : (
                <div className='h-24 w-24 rounded-full mx-auto flex items-center justify-center bg-muted text-muted-foreground text-3xl uppercase'>
                  {user?.username?.[0] || '?'}
                </div>
              )}

              {isEditing ? (
                <>
                  <div className='flex flex-col gap-2'>
                    <Label htmlFor='username'>Username</Label>
                    <Input
                      id='username'
                      name='username'
                      value={form.username}
                      onChange={handleChange}
                    />
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Label htmlFor='email'>Email</Label>
                    <Input
                      id='email'
                      name='email'
                      type='email'
                      value={form.email}
                      onChange={handleChange}
                    />
                  </div>

                  <div className='flex flex-col gap-2'>
                    <Label htmlFor='picture'>Profile picture</Label>
                    <Input
                      id='picture'
                      type='file'
                      accept='image/*'
                      onChange={(e) => setFile(e.target.files[0] || null)}
                    />
                  </div>

                  <div className='flex gap-2'>
                    <Button
                      onClick={handleSave}
                      disabled={saving}
                      className='flex-1 bg-blue-900 hover:bg-blue-900/80'
                    >
                      <Save /> {saving ? 'Saving...' : 'Save'}
                    </Button>

                    <Button
                      variant='outline'
                      onClick={handleCancel}
                      disabled={saving}
                      className='flex-1'
                    >
                      <X /> Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <div className='flex flex-col gap-2 text-sm'>
                  <p>
                    <span className='text-muted-foreground'>Username: </span>
                    {user?.username || "N/A"}
                  </p>
                  <p>
                    <span className='text-muted-foreground'>Email: </span>
                    {user?.email || "N/A"}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  )
}

export default Profile