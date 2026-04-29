import React, { useEffect, useRef, useState } from 'react'
import { useAppSelector, useAppDispatch } from '@/hooks'
import { AudioType, SET_VOLUME, SET_IS_PLAYING, SET_CURRENT_AUDIO } from '@/store/audioSlice'
import { Button, Slider, Dropdown, MenuProps, Badge } from 'antd'
import {
  SoundOutlined,
  PauseOutlined,
  CoffeeOutlined,
  CloudOutlined,
  SoundFilled,
} from '@ant-design/icons'
import './style.scss'

const AudioPlayer: React.FC = () => {
  const { enabled, currentAudio, volume, isPlaying } = useAppSelector(
    (state) => state.audio,
  )
  const dispatch = useAppDispatch()
  const audioContextRef = useRef<AudioContext | null>(null)
  const gainNodeRef = useRef<GainNode | null>(null)
  const bufferSourceRef = useRef<AudioBufferSourceNode | null>(null)
  const [showDropdown, setShowDropdown] = useState(false)

  const audioOptions = [
    { type: AudioType.RAIN, label: '雨声', icon: <CloudOutlined /> },
    { type: AudioType.WHITE_NOISE, label: '白噪音', icon: <SoundFilled /> },
    { type: AudioType.CAFE, label: '咖啡厅背景', icon: <CoffeeOutlined /> },
  ]

  const initAudioContext = () => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      gainNodeRef.current = audioContextRef.current.createGain()
      gainNodeRef.current.connect(audioContextRef.current.destination)
    }
  }

  const createWhiteNoise = () => {
    if (!audioContextRef.current) return null

    const bufferSize = 2 * audioContextRef.current.sampleRate
    const noiseBuffer = audioContextRef.current.createBuffer(
      1,
      bufferSize,
      audioContextRef.current.sampleRate,
    )
    const output = noiseBuffer.getChannelData(0)

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1
    }

    return noiseBuffer
  }

  const createPinkNoise = () => {
    if (!audioContextRef.current) return null

    const bufferSize = 2 * audioContextRef.current.sampleRate
    const noiseBuffer = audioContextRef.current.createBuffer(
      1,
      bufferSize,
      audioContextRef.current.sampleRate,
    )
    const output = noiseBuffer.getChannelData(0)

    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      b6 = white * 0.115926
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6) * 0.11
      output[i] *= 0.5
    }

    return noiseBuffer
  }

  const createCafeNoise = () => {
    if (!audioContextRef.current) return null

    const bufferSize = 2 * audioContextRef.current.sampleRate
    const noiseBuffer = audioContextRef.current.createBuffer(
      1,
      bufferSize,
      audioContextRef.current.sampleRate,
    )
    const output = noiseBuffer.getChannelData(0)

    for (let i = 0; i < bufferSize; i++) {
      const t = i / audioContextRef.current.sampleRate
      const brownNoise = ((Math.random() * 2 - 1) * 0.2 + Math.sin(t * 10) * 0.05)
      output[i] = brownNoise * 0.5
    }

    return noiseBuffer
  }

  const playAudio = (type: AudioType) => {
    initAudioContext()
    if (!audioContextRef.current) return

    if (bufferSourceRef.current) {
      bufferSourceRef.current.stop()
      bufferSourceRef.current = null
    }

    let buffer: AudioBuffer | null = null
    switch (type) {
      case AudioType.RAIN:
        buffer = createPinkNoise()
        break
      case AudioType.WHITE_NOISE:
        buffer = createWhiteNoise()
        break
      case AudioType.CAFE:
        buffer = createCafeNoise()
        break
    }

    if (!buffer) return

    bufferSourceRef.current = audioContextRef.current.createBufferSource()
    bufferSourceRef.current.buffer = buffer
    bufferSourceRef.current.loop = true

    if (gainNodeRef.current) {
      gainNodeRef.current.gain.setValueAtTime(volume, audioContextRef.current.currentTime)
      bufferSourceRef.current.connect(gainNodeRef.current)
    }

    bufferSourceRef.current.start()
    dispatch(SET_CURRENT_AUDIO(type))
    dispatch(SET_IS_PLAYING(true))
  }

  const stopAudio = () => {
    if (bufferSourceRef.current) {
      bufferSourceRef.current.stop()
      bufferSourceRef.current = null
    }
    dispatch(SET_IS_PLAYING(false))
  }

  const togglePlayPause = () => {
    if (!currentAudio) {
      playAudio(AudioType.WHITE_NOISE)
    } else if (isPlaying) {
      stopAudio()
    } else {
      playAudio(currentAudio)
    }
  }

  const handleVolumeChange = (value: number) => {
    dispatch(SET_VOLUME(value))
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setValueAtTime(value, audioContextRef.current.currentTime)
    }
  }

  const handleMenuClick: MenuProps['onClick'] = ({ key }) => {
    playAudio(key as AudioType)
    setShowDropdown(false)
  }

  useEffect(() => {
    return () => {
      if (bufferSourceRef.current) {
        bufferSourceRef.current.stop()
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  const menuItems: MenuProps['items'] = audioOptions.map((option) => ({
    key: option.type,
    label: (
      <span className="flex items-center gap-2">
        {option.icon}
        {option.label}
      </span>
    ),
  }))

  return (
    <div className="audio-player">
      <Dropdown
        menu={{ items: menuItems, onClick: handleMenuClick }}
        placement="topRight"
        open={showDropdown}
        onOpenChange={setShowDropdown}
      >
        <Badge dot={isPlaying}>
          <Button
            icon={<SoundOutlined />}
            onClick={() => setShowDropdown(!showDropdown)}
            title="背景音效"
          />
        </Badge>
      </Dropdown>

      {enabled && currentAudio && (
        <div className="audio-controls flex items-center gap-2 ml-2">
          <Button
            type="text"
            icon={isPlaying ? <PauseOutlined /> : <SoundOutlined />}
            onClick={togglePlayPause}
            size="small"
          />

          <Slider
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={handleVolumeChange}
            className="w-24"
          />

          <span className="text-xs text-gray-500">
            {audioOptions.find((o) => o.type === currentAudio)?.label}
          </span>
        </div>
      )}
    </div>
  )
}

export default React.memo(AudioPlayer)
