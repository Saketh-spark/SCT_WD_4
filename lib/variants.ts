import { Variants } from 'framer-motion'

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: { 
    opacity: 1, 
    y: 0, 
    transition: { duration: 0.5, ease: [0.4, 0, 0.2, 1] } 
  }
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { 
    opacity: 1, 
    transition: { duration: 0.3 } 
  }
}

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    transition: { duration: 0.4, ease: [0.34, 1.56, 0.64, 1] } 
  }
}

export const taskItem: Variants = {
  hidden: { opacity: 0, x: -24, height: 0 },
  visible: { 
    opacity: 1, 
    x: 0, 
    height: 'auto', 
    transition: { duration: 0.35, ease: 'easeOut' } 
  },
  exit: { 
    opacity: 0, 
    x: 24, 
    height: 0, 
    scale: 0.95, 
    transition: { duration: 0.25 } 
  }
}

export const staggerContainer: Variants = {
  hidden: {},
  visible: { 
    transition: { staggerChildren: 0.06, delayChildren: 0.05 } 
  }
}

export const modalBackdrop: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 }
}

export const modalContent: Variants = {
  hidden: { opacity: 0, scale: 0.9, y: 20 },
  visible: { 
    opacity: 1, 
    scale: 1, 
    y: 0, 
    transition: { duration: 0.3, ease: [0.34, 1.56, 0.64, 1] } 
  },
  exit: { 
    opacity: 0, 
    scale: 0.95, 
    y: 10, 
    transition: { duration: 0.2 } 
  }
}

export const sidebarItem: Variants = {
  hidden: { opacity: 0, x: -16 },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: { duration: 0.2, ease: 'easeOut' }
  }
}
