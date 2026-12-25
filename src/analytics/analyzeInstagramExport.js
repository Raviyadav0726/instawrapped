import JSZip from 'jszip'

const MAX_JSON_SIZE = 150 * 1024 * 1024

const METRICS = [
  'likes',
  'storyLikes',
  'comments',
  'commentLikes',
  'savedPosts',
  'polls',
  'ownStories',
  'reposts',
  'storyViews',
  'inboxMessages',
  'followers',
  'following',
]

const ACTIVITY_METRICS = [
  'likes',
  'storyLikes',
  'comments',
  'commentLikes',
  'savedPosts',
  'polls',
  'ownStories',
  'reposts',
]

const DAY_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday',
  'Thursday', 'Friday', 'Saturday',
]

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

function normalizeTimestamp(value) {
  const timestamp = Number(value)

  if (!Number.isFinite(timestamp) || timestamp <= 0) return null

  return timestamp > 100000000000
    ? Math.floor(timestamp / 1000)
    : Math.floor(timestamp)
}

function getTimestamp(item) {
  return normalizeTimestamp(
    item?.timestamp ??
    item?.creation_timestamp ??
    item?.timestamp_ms ??
    item?.string_list_data?.[0]?.timestamp ??
    item?.string_map_data?.Time?.timestamp
  )
}

function asArray(value) {
  return Array.isArray(value) ? value : []
}

function emptyStats() {
  return Object.fromEntries(METRICS.map(metric => [metric, 0]))
}

function emptyBucket() {
  return {
    ...emptyStats(),
    totalActivities: 0,
  }
}

function getMonthKey(timestamp) {
  const date = new Date(timestamp * 1000)

  return `${date.getUTCFullYear()}-${String(
    date.getUTCMonth() + 1
  ).padStart(2, '0')}`
}

function getMonthLabel(key) {
  const [year, month] = key.split('-').map(Number)

  return new Date(Date.UTC(year, month - 1, 1))
    .toLocaleDateString('en-US', {
      month: 'short',
      year: '2-digit',
      timeZone: 'UTC',
    })
}

function getDateKey(timestamp) {
  return new Date(timestamp * 1000).toISOString().slice(0, 10)
}

function getDateLabel(dateKey) {
  return new Date(`${dateKey}T00:00:00Z`)
    .toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    })
}

async function readJson(entry) {
  const size = entry._data?.uncompressedSize

  if (typeof size === 'number' && size > MAX_JSON_SIZE) {
    throw new Error('JSON file exceeds the processing size limit.')
  }

  return JSON.parse(await entry.async('string'))
}

function isInSelectedYear(timestamp, selectedYear) {
  if (!timestamp) return false
  if (selectedYear === 'all') return true

  const year = new Date(timestamp * 1000).getUTCFullYear()
  return year === Number(selectedYear)
}

function addRecord(events, records, metric, timestampGetter = getTimestamp) {
  for (const record of asArray(records)) {
    const timestamp = timestampGetter(record)

    if (timestamp) {
      events.push({ timestamp, metric })
    }
  }
}

function extractCommentRecords(data) {
  if (Array.isArray(data)) return data

  if (!data || typeof data !== 'object') return []

  const records = []

  for (const [key, value] of Object.entries(data)) {
    if (key.toLowerCase().includes('comment') && Array.isArray(value)) {
      records.push(...value)
    }
  }

  return records
}

function extractCommentLikeRecords(data) {
  if (Array.isArray(data)) return data

  if (!data || typeof data !== 'object') return []

  for (const [key, value] of Object.entries(data)) {
    if (key.toLowerCase().includes('comment') && Array.isArray(value)) {
      return value
    }
  }

  return []
}

function extractSavedRecords(data) {
  if (Array.isArray(data)) return data

  if (!data || typeof data !== 'object') return []

  for (const [key, value] of Object.entries(data)) {
    if (key.toLowerCase().includes('saved') && Array.isArray(value)) {
      return value
    }
  }

  return []
}

function longestStreak(dateKeys) {
  if (!dateKeys.length) return null

  let best = 1
  let current = 1
  let bestStart = dateKeys[0]
  let bestEnd = dateKeys[0]
  let currentStart = dateKeys[0]

  for (let index = 1; index < dateKeys.length; index += 1) {
    const previous = new Date(`${dateKeys[index - 1]}T00:00:00Z`)
    const currentDate = new Date(`${dateKeys[index]}T00:00:00Z`)
    const difference = (currentDate - previous) / 86400000

    if (difference === 1) {
      current += 1
    } else {
      current = 1
      currentStart = dateKeys[index]
    }

    if (current > best) {
      best = current
      bestStart = currentStart
      bestEnd = dateKeys[index]
    }
  }

  return {
    days: best,
    start: getDateLabel(bestStart),
    end: getDateLabel(bestEnd),
  }
}

export async function analyzeInstagramExport(file, selectedYear = 2026) {
  if (!file || !file.name?.toLowerCase().endsWith('.zip')) {
    throw new Error('Please select a valid Instagram ZIP file.')
  }

  const zip = await JSZip.loadAsync(file)

  const entries = Object.values(zip.files).filter(
    entry => !entry.dir && entry.name.toLowerCase().endsWith('.json')
  )

  if (!entries.length) {
    throw new Error('No JSON files found in this Instagram export.')
  }

  const paths = entries.map(entry => ({
    entry,
    path: entry.name.replace(/\\/g, '/').toLowerCase(),
  }))

  const findFiles = predicate =>
    paths.filter(item => predicate(item.path))

  const has = (path, fragment) => path.includes(fragment)

  const likeFiles = findFiles(path =>
    has(path, 'your_instagram_activity/likes/') &&
    path.endsWith('/liked_posts.json')
  )

  const storyLikeFiles = findFiles(path =>
    has(path, 'your_instagram_activity/story_interactions/') &&
    path.endsWith('/story_likes.json')
  )

  const commentFiles = findFiles(path =>
    has(path, 'your_instagram_activity/comments/') &&
    path.endsWith('.json')
  )

  const commentLikeFiles = findFiles(path =>
    has(path, 'your_instagram_activity/likes/') &&
    path.endsWith('/liked_comments.json')
  )

  const savedFiles = findFiles(path =>
    has(path, 'your_instagram_activity/saved/') &&
    path.endsWith('/saved_posts.json')
  )

  const pollFiles = findFiles(path =>
    has(path, 'your_instagram_activity/story_interactions/') &&
    path.endsWith('/polls.json')
  )

  const ownStoryFiles = findFiles(path =>
    has(path, 'your_instagram_activity/media/') &&
    path.endsWith('/stories.json')
  )

  const repostFiles = findFiles(path =>
    has(path, 'your_instagram_activity/media/') &&
    path.endsWith('/reposts.json')
  )

  const storyViewFiles = findFiles(path =>
    has(path, 'your_instagram_activity/story_interactions/') &&
    path.endsWith('/stories_viewed.json')
  )

  const followerFiles = findFiles(path =>
    has(path, 'connections/followers_and_following/') &&
    /followers_\d+\.json$/.test(path)
  )

  const followingFiles = findFiles(path =>
    has(path, 'connections/followers_and_following/') &&
    path.endsWith('/following.json')
  )

  const inboxFiles = findFiles(path =>
    /(?:^|\/)your_instagram_activity\/messages\/inbox\/.+\/message_\d+\.json$/.test(path)
  )

  const events = []
  let filesProcessed = 0
  let filesSkipped = 0

  async function processFiles(fileItems, callback) {
    for (const item of fileItems) {
      try {
        const data = await readJson(item.entry)
        callback(data, item.path)
        filesProcessed += 1
      } catch {
        filesSkipped += 1
      }
    }
  }

  await processFiles(likeFiles, data => {
    addRecord(events, data, 'likes')
  })

  await processFiles(storyLikeFiles, data => {
    addRecord(events, data, 'storyLikes')
  })

  await processFiles(commentFiles, data => {
    addRecord(events, extractCommentRecords(data), 'comments')
  })

  await processFiles(commentLikeFiles, data => {
    addRecord(events, extractCommentLikeRecords(data), 'commentLikes')
  })

  await processFiles(savedFiles, data => {
    addRecord(events, extractSavedRecords(data), 'savedPosts')
  })

  await processFiles(pollFiles, data => {
    addRecord(events, data, 'polls')
  })

  await processFiles(ownStoryFiles, data => {
    addRecord(events, data?.ig_stories, 'ownStories')
  })

  await processFiles(repostFiles, data => {
    addRecord(events, data, 'reposts')
  })

  await processFiles(storyViewFiles, data => {
    addRecord(events, data, 'storyViews')
  })

  await processFiles(followerFiles, data => {
    addRecord(events, data, 'followers')
  })

  await processFiles(followingFiles, data => {
    addRecord(events, data?.relationships_following, 'following')
  })

  // Only message timestamps are read. Message bodies are never accessed.
  await processFiles(inboxFiles, data => {
    addRecord(events, data?.messages, 'inboxMessages')
  })

  const availableYears = [
    ...new Set(
      events.map(event =>
        new Date(event.timestamp * 1000).getUTCFullYear()
      )
    ),
  ].sort((a, b) => b - a)

  const normalizedYear = selectedYear === 'all'
    ? 'all'
    : Number(selectedYear)

  const filteredEvents = events.filter(event =>
    isInSelectedYear(event.timestamp, normalizedYear)
  )

  const stats = emptyStats()
  const monthly = {}
  const daily = {}
  const hourly = Array(24).fill(0)
  const weekdays = Array(7).fill(0)
  const activeDateSet = new Set()

  for (const event of filteredEvents) {
    const { timestamp, metric } = event
    const date = new Date(timestamp * 1000)
    const monthKey = getMonthKey(timestamp)
    const dateKey = getDateKey(timestamp)

    stats[metric] += 1

    if (!monthly[monthKey]) monthly[monthKey] = emptyBucket()
    if (!daily[dateKey]) daily[dateKey] = 0

    monthly[monthKey][metric] += 1
    daily[dateKey] += 1

    if (ACTIVITY_METRICS.includes(metric)) {
      monthly[monthKey].totalActivities += 1
      activeDateSet.add(dateKey)
    }

    if (ACTIVITY_METRICS.includes(metric)) {
      hourly[date.getUTCHours()] += 1
      weekdays[date.getUTCDay()] += 1
    }
  }

  stats.totalActivities = ACTIVITY_METRICS.reduce(
    (total, metric) => total + stats[metric],
    0
  )

  const monthlyActivity = Object.entries(monthly)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, values]) => ({
      key,
      label: getMonthLabel(key),
      ...values,
    }))

  const activeDates = [...activeDateSet].sort()
  const activeDays = activeDates.length

  const dailyEntries = Object.entries(daily)
    .filter(([date]) => activeDateSet.has(date))
    .sort((a, b) => b[1] - a[1])

  const busiestDay = dailyEntries.length
    ? {
        date: getDateLabel(dailyEntries[0][0]),
        value: dailyEntries[0][1],
      }
    : null

  const busiestMonth = monthlyActivity.reduce((best, month) =>
    !best || month.totalActivities > best.value
      ? { month: month.label, value: month.totalActivities }
      : best,
  null)

  const busiestHourValue = Math.max(...hourly)
  const busiestHourIndex = hourly.indexOf(busiestHourValue)

  const busiestHour = busiestHourValue > 0
    ? {
        hour: busiestHourIndex,
        label: new Date(Date.UTC(2020, 0, 1, busiestHourIndex))
          .toLocaleTimeString('en-US', {
            hour: 'numeric',
            hour12: true,
            timeZone: 'UTC',
          }),
        value: busiestHourValue,
      }
    : null

  const busiestWeekdayValue = Math.max(...weekdays)
  const busiestWeekdayIndex = weekdays.indexOf(busiestWeekdayValue)

  const busiestWeekday = busiestWeekdayValue > 0
    ? {
        day: DAY_NAMES[busiestWeekdayIndex],
        value: busiestWeekdayValue,
      }
    : null

  function findPeak(metric) {
    const peak = monthlyActivity.reduce((best, month) =>
      !best || month[metric] > best.value
        ? { month: month.label, value: month[metric] }
        : best,
    null)

    return peak?.value > 0 ? peak : null
  }

  const yearsInRange = normalizedYear === 'all'
    ? availableYears
    : [normalizedYear]

  let dateStart
  let dateEnd

  if (normalizedYear === 'all') {
    dateStart = yearsInRange.length
      ? `1 Jan ${Math.min(...yearsInRange)}`
      : 'No dates found'

    dateEnd = yearsInRange.length
      ? `31 Dec ${Math.max(...yearsInRange)}`
      : 'No dates found'
  } else {
    dateStart = `1 Jan ${normalizedYear}`
    dateEnd = `31 Dec ${normalizedYear}`
  }

  const uniqueChatFolders = new Set(
    inboxFiles.map(item => {
      const match = item.path.match(
        /your_instagram_activity\/messages\/inbox\/(.+?)\/message_\d+\.json$/
      )

      return match?.[1] || item.path
    })
  )

  const detected = []

  if (likeFiles.length) detected.push('likes')
  if (storyLikeFiles.length) detected.push('story likes')
  if (commentFiles.length) detected.push('comments')
  if (commentLikeFiles.length) detected.push('comment likes')
  if (savedFiles.length) detected.push('saved posts')
  if (pollFiles.length) detected.push('poll responses')
  if (ownStoryFiles.length) detected.push('your stories')
  if (repostFiles.length) detected.push('reposts')
  if (storyViewFiles.length) detected.push('story views')
  if (inboxFiles.length) detected.push('inbox activity')
  if (followerFiles.length || followingFiles.length) detected.push('connections')

  return {
    selectedYear: normalizedYear,
    availableYears,
    dateRange: {
      start: dateStart,
      end: dateEnd,
      label: normalizedYear === 'all'
        ? `ALL TIME · ${dateStart} — ${dateEnd}`
        : `${dateStart.toUpperCase()} — ${dateEnd.toUpperCase()}`,
    },
    stats,
    monthlyActivity,
    peaks: {
      likes: findPeak('likes'),
      storyLikes: findPeak('storyLikes'),
      comments: findPeak('comments'),
      commentLikes: findPeak('commentLikes'),
      savedPosts: findPeak('savedPosts'),
      polls: findPeak('polls'),
      ownStories: findPeak('ownStories'),
      reposts: findPeak('reposts'),
      storyViews: findPeak('storyViews'),
      inboxMessages: findPeak('inboxMessages'),
    },
    activity: {
      activeDays,
      averagePerActiveDay: activeDays
        ? Math.round(stats.totalActivities / activeDays)
        : 0,
      busiestDay,
      busiestMonth,
      busiestHour,
      busiestWeekday,
      longestStreak: longestStreak(activeDates),
      hourly,
      weekdays: DAY_NAMES.map((day, index) => ({
        day,
        value: weekdays[index],
      })),
    },
    messages: {
      total: stats.inboxMessages,
      chatCount: uniqueChatFolders.size,
      filesFound: inboxFiles.length,
    },
    detected,
    filesProcessed,
    filesSkipped,
    inboxFilesProcessed: inboxFiles.length,
  }
}
