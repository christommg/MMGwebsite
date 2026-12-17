import clsx from 'clsx'
import React from 'react'

interface Props {
  className?: string
  loading?: 'lazy' | 'eager'
  priority?: 'auto' | 'high' | 'low'
}

export const Logo = ({ className, loading = 'eager', priority = 'high' }: Props) => (
  /* eslint-disable-next-line @next/next/no-img-element */
  <img
    alt="Monster Media Group"
    width={332}
    height={60}
    loading={loading}
    fetchPriority={priority}
    decoding="async"
    className={clsx('h-[25px] w-auto min-[1441px]:h-[60px]', className)}
    src="/brand/mmg-logo.webp"
  />
)
