import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

gsap.defaults({ ease: 'power3.out' })

if (import.meta.env.DEV) Object.assign(window, { __ST: ScrollTrigger, __gsap: gsap })

export { gsap, ScrollTrigger, SplitText, useGSAP }
