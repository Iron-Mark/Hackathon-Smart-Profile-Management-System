import React, { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import getFileFromFolder from '@/tools/buckets/getFileFromFolder'
import getFromDatabase from '@/tools/database/getFromDatabase'
import { Button } from '@/components/ui/button'

interface ProfileHeaderProps {
  onProfileImageUpload?: (file: File) => void | Promise<void>
  onBannerImageUpload?: (file: File) => void | Promise<void>
  className?: string
  userId: string
}

interface ImageUploadControlProps {
  label: string
  inputLabel: string
  inputRef: React.RefObject<HTMLInputElement>
  onChange: React.ChangeEventHandler<HTMLInputElement>
}

const uploadButtonClassName =
  'inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium text-primary transition-colors hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'

function ImageUploadControl ({
  label,
  inputLabel,
  inputRef,
  onChange
}: ImageUploadControlProps) {
  return (
    <>
      <Button
        type='button'
        variant='ghost'
        className={uploadButtonClassName}
        onClick={() => inputRef.current?.click()}
      >
        {label}
      </Button>
      <input
        type='file'
        ref={inputRef}
        accept='image/*'
        aria-label={inputLabel}
        onChange={onChange}
        className='hidden'
      />
    </>
  )
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  onProfileImageUpload,
  onBannerImageUpload,
  className,
  userId
}) => {
  const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null)
  const [bannerImageUrl, setBannerImageUrl] = useState<string | null>(null)
  const [userData, setUserData] = useState<{ name: string; email: string }>({
    name: '',
    email: ''
  })

  useEffect(() => {
    let isMounted = true

    async function getData () {
      if (!userId) return
      try {
        const [profileImage, bannerImage, name, email] = await Promise.all([
          getFileFromFolder({
            bucketName: 'pictures-and-documents',
            type: 'Profile Picture',
            fileName: 'profile-picture',
            userId
          }),
          getFileFromFolder({
            bucketName: 'pictures-and-documents',
            type: 'Banner Picture',
            fileName: 'banner-picture',
            userId
          }),
          getFromDatabase({
            table: 'account_details',
            column: 'name',
            getAll: false,
            match: { id: userId }
          }),
          getFromDatabase({
            table: 'account_details',
            column: 'email',
            getAll: false,
            match: { id: userId }
          })
        ])

        if (isMounted) {
          setUserData({
            name: name[0]?.name || '',
            email: email[0]?.email || ''
          })
          setProfileImageUrl(profileImage)
          setBannerImageUrl(bannerImage)
        }
      } catch (error) {
        console.error('Error fetching profile:', error)
      }
    }

    getData()

    return () => {
      isMounted = false
    }
  }, [userId])

  const profileImageInputRef = useRef<HTMLInputElement>(null)
  const bannerImageInputRef = useRef<HTMLInputElement>(null)

  const handleImageChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
    setImagePreview: React.Dispatch<React.SetStateAction<string | null>>,
    uploadCallback: ((file: File) => void | Promise<void>) | undefined,
    errorMessage: string
  ) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    if (!file) return

    try {
      const preview = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result)
          else reject(new Error('Could not read the selected image'))
        }
        reader.onerror = () => reject(reader.error ?? new Error('Could not read the selected image'))
        reader.readAsDataURL(file)
      })

      await uploadCallback?.(file)
      setImagePreview(preview)
    } catch (error) {
      console.error('Error uploading profile image:', error)
      toast.error(errorMessage)
    } finally {
      input.value = ''
    }
  }

  const initials = userData.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part.charAt(0))
    .join('')
    .toUpperCase()

  return (
    <div className={`w-full max-w-4xl mx-auto ${className ?? ''}`}>
      {bannerImageUrl && (
        <div className='mb-5 h-24 overflow-hidden rounded-md bg-muted sm:h-32'>
          <img
            src={bannerImageUrl}
            alt='Profile cover photo'
            className='h-full w-full object-cover'
          />
        </div>
      )}

      <section className='flex flex-col gap-4 sm:flex-row sm:items-center'>
        <div className='flex min-w-0 items-center gap-4'>
          <div className='flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xl font-semibold text-muted-foreground sm:h-24 sm:w-24'>
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt='Profile photo'
                className='h-full w-full object-cover'
              />
            ) : (
              <span aria-hidden='true'>{initials || 'P'}</span>
            )}
          </div>
          <div className='min-w-0'>
            <h1 className='truncate text-2xl font-semibold tracking-tight text-foreground sm:text-3xl'>
              {userData.name || 'Your profile'}
            </h1>
            {userData.email && (
              <p className='mt-1 truncate text-sm text-muted-foreground'>
                {userData.email}
              </p>
            )}
          </div>
        </div>

        <div className='flex flex-wrap gap-1 sm:ml-auto'>
          <ImageUploadControl
            label={profileImageUrl ? 'Change photo' : 'Add photo'}
            inputLabel='Choose a profile photo'
            inputRef={profileImageInputRef}
            onChange={event =>
              handleImageChange(event, setProfileImageUrl, onProfileImageUpload, 'Could not update profile photo')
            }
          />
          <ImageUploadControl
            label={bannerImageUrl ? 'Change cover' : 'Add cover'}
            inputLabel='Choose a cover photo'
            inputRef={bannerImageInputRef}
            onChange={event =>
              handleImageChange(event, setBannerImageUrl, onBannerImageUpload, 'Could not update cover photo')
            }
          />
        </div>
      </section>
    </div>
  )
}

export default ProfileHeader
