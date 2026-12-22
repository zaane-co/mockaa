// Real device models. Shapes come from published body dimensions (width x height in mm),
// corner radius and screen bezels. No logos are drawn: only the hardware's shape and finish.

export type Cutout = 'island' | 'notch' | 'punch' | 'punch-left' | 'punch-right' | 'home' | 'none'
export type Buttons = 'iphone' | 'iphone-action' | 'iphone-control' | 'samsung' | 'pixel' | 'oneplus'
export type Swatch = { name: string; v: string }

interface Base {
  id: string
  name: string
  brand: string
  colors: Swatch[]
  /** Size relative to the generic device of the same type (1 = same). */
  size: number
}

export interface PhoneModel extends Base {
  device: 'phone'
  aspect: number // body width / height
  radius: number // corner radius, fraction of body width
  inset: number // screen inset per side, fraction of body width
  band: number // visible metal band, fraction of body width
  cutout: Cutout
  buttons: Buttons
  insetY?: number // top/bottom bezel, fraction of body width (home-button phones)
  crease?: 'vertical' | 'horizontal' // foldables, shown open
}

export interface TabletModel extends Base {
  device: 'tablet'
  aspect: number
  radius: number // fraction of the short side
  inset: number // fraction of the short side
}

export interface LaptopModel extends Base {
  device: 'laptop'
  screen: number // screen width / height
  notch: boolean
}

export interface DesktopModel extends Base {
  device: 'desktop'
  screen: number
  chin: number // coloured chin under the screen, fraction of width (0 = none)
  bezel: string // front bezel colour
}

export interface WatchModel extends Base {
  device: 'watch'
  round: boolean
}

export type Model = PhoneModel | TabletModel | LaptopModel | DesktopModel | WatchModel

const ph = (id: string, name: string, brand: string, mm: [number, number], o: Omit<PhoneModel, 'id' | 'name' | 'brand' | 'device' | 'aspect' | 'size'>): PhoneModel => ({
  id, name, brand, device: 'phone', aspect: mm[0] / mm[1], size: mm[1] / 150, ...o,
})
const tab = (id: string, name: string, brand: string, mm: [number, number], o: Omit<TabletModel, 'id' | 'name' | 'brand' | 'device' | 'aspect' | 'size'>): TabletModel => ({
  // generic tablet height is 1.45x a generic 150 mm phone
  id, name, brand, device: 'tablet', aspect: mm[0] / mm[1], size: mm[1] / 150 / 1.45, ...o,
})

const TI_PRO: Swatch[] = [
  { name: 'Desert Titanium', v: '#c2a68f' },
  { name: 'Natural Titanium', v: '#a8a39a' },
  { name: 'White Titanium', v: '#e4e2dd' },
  { name: 'Black Titanium', v: '#3a3a3c' },
]

const lap = (id: string, name: string, brand: string, screen: number, notch: boolean, size: number, colors: Swatch[]): LaptopModel => ({
  id, name, brand, device: 'laptop', screen, notch, size, colors,
})

const S25: Swatch[] = [
  { name: 'Navy', v: '#2c3546' }, { name: 'Icyblue', v: '#bcd3e6' }, { name: 'Mint', v: '#cfe3d3' }, { name: 'Silver Shadow', v: '#c9cbcd' },
]
const S24: Swatch[] = [
  { name: 'Onyx Black', v: '#25262a' }, { name: 'Marble Grey', v: '#b4b6b8' }, { name: 'Cobalt Violet', v: '#6f6a9a' }, { name: 'Amber Yellow', v: '#ecdc9a' },
]
const A_SERIES: Swatch[] = [
  { name: 'Awesome Black', v: '#2a2b2d' }, { name: 'Awesome White', v: '#ecebe8' }, { name: 'Awesome Lavender', v: '#d9cfe3' }, { name: 'Awesome Lime', v: '#dfe9b0' },
]
const PIXEL10P: Swatch[] = [
  { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Porcelain', v: '#ece6dc' }, { name: 'Moonstone', v: '#7e8790' }, { name: 'Jade', v: '#d9e5d6' },
]
const NOTHING: Swatch[] = [{ name: 'White', v: '#ecebe8' }, { name: 'Black', v: '#25262a' }]

export const MODELS: Model[] = [
  // ---------- phones ----------
  ph('iphone-17-pro', 'iPhone 17 Pro', 'Apple', [71.9, 150], { radius: 0.165, inset: 0.034, band: 0.014, cutout: 'island', buttons: 'iphone-control', colors: [
    { name: 'Cosmic Orange', v: '#e2793a' }, { name: 'Deep Blue', v: '#2f3b55' }, { name: 'Silver', v: '#e3e4e5' },
  ] }),
  ph('iphone-17-pro-max', 'iPhone 17 Pro Max', 'Apple', [78, 163.4], { radius: 0.16, inset: 0.032, band: 0.014, cutout: 'island', buttons: 'iphone-control', colors: [
    { name: 'Cosmic Orange', v: '#e2793a' }, { name: 'Deep Blue', v: '#2f3b55' }, { name: 'Silver', v: '#e3e4e5' },
  ] }),
  ph('iphone-air', 'iPhone Air', 'Apple', [74.7, 156.2], { radius: 0.16, inset: 0.034, band: 0.012, cutout: 'island', buttons: 'iphone-control', colors: [
    { name: 'Space Black', v: '#2a2b2e' }, { name: 'Cloud White', v: '#f1f0ec' }, { name: 'Light Gold', v: '#eadcc2' }, { name: 'Sky Blue', v: '#cfdeea' },
  ] }),
  ph('iphone-17', 'iPhone 17', 'Apple', [71.5, 149.6], { radius: 0.165, inset: 0.036, band: 0.016, cutout: 'island', buttons: 'iphone-control', colors: [
    { name: 'Black', v: '#2e2e30' }, { name: 'White', v: '#f3f2ee' }, { name: 'Mist Blue', v: '#b6c8d8' }, { name: 'Sage', v: '#b9c4a8' }, { name: 'Lavender', v: '#d6cbe3' },
  ] }),
  ph('iphone-16-pro', 'iPhone 16 Pro', 'Apple', [71.5, 149.6], { radius: 0.165, inset: 0.036, band: 0.014, cutout: 'island', buttons: 'iphone-control', colors: TI_PRO }),
  ph('iphone-16-pro-max', 'iPhone 16 Pro Max', 'Apple', [77.6, 163], { radius: 0.16, inset: 0.034, band: 0.014, cutout: 'island', buttons: 'iphone-control', colors: TI_PRO }),
  ph('iphone-16', 'iPhone 16', 'Apple', [71.6, 147.6], { radius: 0.165, inset: 0.046, band: 0.016, cutout: 'island', buttons: 'iphone-control', colors: [
    { name: 'Ultramarine', v: '#8594e6' }, { name: 'Teal', v: '#93c5bf' }, { name: 'Pink', v: '#f0bcd2' }, { name: 'White', v: '#f3f2ee' }, { name: 'Black', v: '#2e2e30' },
  ] }),
  ph('iphone-15-pro', 'iPhone 15 Pro', 'Apple', [70.6, 146.6], { radius: 0.165, inset: 0.038, band: 0.014, cutout: 'island', buttons: 'iphone-action', colors: [
    { name: 'Natural Titanium', v: '#a8a39a' }, { name: 'Blue Titanium', v: '#3f4a5a' }, { name: 'White Titanium', v: '#e4e2dd' }, { name: 'Black Titanium', v: '#3a3a3c' },
  ] }),
  ph('iphone-14', 'iPhone 14', 'Apple', [71.5, 146.7], { radius: 0.15, inset: 0.05, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Midnight', v: '#2c2f36' }, { name: 'Starlight', v: '#ece4d6' }, { name: 'Blue', v: '#a6c1dd' }, { name: 'Purple', v: '#d9cde3' }, { name: 'Red', v: '#a8222a' }, { name: 'Yellow', v: '#f3e08a' },
  ] }),
  ph('iphone-13', 'iPhone 13', 'Apple', [71.5, 146.7], { radius: 0.15, inset: 0.05, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Midnight', v: '#2c2f36' }, { name: 'Starlight', v: '#ece4d6' }, { name: 'Blue', v: '#3e5d7a' }, { name: 'Pink', v: '#f5d9d3' }, { name: 'Green', v: '#3f4d3f' }, { name: 'Red', v: '#a8222a' },
  ] }),
  ph('iphone-12', 'iPhone 12', 'Apple', [71.5, 146.7], { radius: 0.145, inset: 0.052, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Black', v: '#24262a' }, { name: 'White', v: '#f2f1ec' }, { name: 'Blue', v: '#2c4a6b' }, { name: 'Green', v: '#cfe5d3' }, { name: 'Purple', v: '#c9c1dd' }, { name: 'Red', v: '#a8222a' },
  ] }),
  ph('iphone-11', 'iPhone 11', 'Apple', [75.7, 150.9], { radius: 0.17, inset: 0.062, band: 0.018, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Black', v: '#1f2023' }, { name: 'White', v: '#f2f1ec' }, { name: 'Purple', v: '#d1c6e0' }, { name: 'Green', v: '#c9e2cf' }, { name: 'Yellow', v: '#f6e7a0' }, { name: 'Red', v: '#a8222a' },
  ] }),
  ph('iphone-xr', 'iPhone XR', 'Apple', [75.7, 150.9], { radius: 0.17, inset: 0.062, band: 0.018, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Black', v: '#1f2023' }, { name: 'White', v: '#f2f1ec' }, { name: 'Blue', v: '#6fa2cf' }, { name: 'Yellow', v: '#f4d35e' }, { name: 'Coral', v: '#f2735d' }, { name: 'Red', v: '#a8222a' },
  ] }),
  ph('iphone-xs', 'iPhone X / XS', 'Apple', [70.9, 143.6], { radius: 0.16, inset: 0.045, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Space Gray', v: '#3b3c3e' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Gold', v: '#e9d9be' },
  ] }),
  ph('iphone-se', 'iPhone SE / 8', 'Apple', [67.3, 138.4], { radius: 0.17, inset: 0.066, insetY: 0.256, band: 0.012, cutout: 'home', buttons: 'iphone', colors: [
    { name: 'Midnight', v: '#24262a' }, { name: 'Starlight', v: '#ece4d6' }, { name: 'Red', v: '#a8222a' }, { name: 'Space Gray', v: '#3b3c3e' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Gold', v: '#e9d9be' },
  ] }),
  ph('iphone-8-plus', 'iPhone 8 Plus', 'Apple', [78.1, 158.4], { radius: 0.16, inset: 0.061, insetY: 0.234, band: 0.012, cutout: 'home', buttons: 'iphone', colors: [
    { name: 'Space Gray', v: '#3b3c3e' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Gold', v: '#e9d9be' }, { name: 'Red', v: '#a8222a' },
  ] }),
  ph('galaxy-z-fold6', 'Galaxy Z Fold6 (open)', 'Samsung', [132.6, 153.5], { radius: 0.06, inset: 0.022, band: 0.01, cutout: 'punch-right', buttons: 'samsung', crease: 'vertical', colors: [
    { name: 'Silver Shadow', v: '#c9cbcd' }, { name: 'Pink', v: '#efd3d6' }, { name: 'Navy', v: '#2c3546' }, { name: 'Crafted Black', v: '#1f2022' },
  ] }),
  ph('galaxy-z-flip6', 'Galaxy Z Flip6 (open)', 'Samsung', [71.9, 165.1], { radius: 0.13, inset: 0.032, band: 0.012, cutout: 'punch', buttons: 'samsung', crease: 'horizontal', colors: [
    { name: 'Blue', v: '#a9c1e0' }, { name: 'Mint', v: '#cfe6d6' }, { name: 'Silver Shadow', v: '#c9cbcd' }, { name: 'Yellow', v: '#f3e6a5' },
  ] }),
  ph('galaxy-s25-ultra', 'Galaxy S25 Ultra', 'Samsung', [77.6, 162.8], { radius: 0.06, inset: 0.026, band: 0.01, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Titanium Silverblue', v: '#a9b5c4' }, { name: 'Titanium Black', v: '#2e2f31' }, { name: 'Titanium Gray', v: '#8c8b88' }, { name: 'Titanium Whitesilver', v: '#e2e3e2' },
  ] }),
  ph('galaxy-s25', 'Galaxy S25', 'Samsung', [70.5, 146.9], { radius: 0.14, inset: 0.03, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Navy', v: '#2c3546' }, { name: 'Icyblue', v: '#bcd3e6' }, { name: 'Mint', v: '#cfe3d3' }, { name: 'Silver Shadow', v: '#c9cbcd' },
  ] }),
  ph('galaxy-a56', 'Galaxy A56', 'Samsung', [77.5, 162.2], { radius: 0.13, inset: 0.046, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Awesome Graphite', v: '#3a3b3d' }, { name: 'Awesome Lightgray', v: '#d9d9d9' }, { name: 'Awesome Olive', v: '#9fa58a' }, { name: 'Awesome Pink', v: '#e9c9cf' },
  ] }),
  ph('pixel-9-pro', 'Pixel 9 Pro', 'Google', [72, 152.8], { radius: 0.15, inset: 0.033, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Porcelain', v: '#ece6dc' }, { name: 'Hazel', v: '#8e958b' }, { name: 'Rose Quartz', v: '#efcfca' },
  ] }),
  ph('pixel-9-pro-xl', 'Pixel 9 Pro XL', 'Google', [76.6, 162.8], { radius: 0.14, inset: 0.031, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Porcelain', v: '#ece6dc' }, { name: 'Hazel', v: '#8e958b' }, { name: 'Rose Quartz', v: '#efcfca' },
  ] }),
  ph('pixel-9-pro-fold', 'Pixel 9 Pro Fold (open)', 'Google', [150.2, 155.2], { radius: 0.06, inset: 0.03, band: 0.01, cutout: 'punch-right', buttons: 'pixel', crease: 'vertical', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Porcelain', v: '#ece6dc' },
  ] }),
  ph('oneplus-13', 'OnePlus 13', 'OnePlus', [76.5, 162.9], { radius: 0.13, inset: 0.03, band: 0.012, cutout: 'punch-left', buttons: 'oneplus', colors: [
    { name: 'Black Eclipse', v: '#1d1e22' }, { name: 'Arctic Dawn', v: '#e6e8ea' }, { name: 'Midnight Ocean', v: '#2a3550' },
  ] }),

  // ---- more Apple ----
  ph('iphone-16-plus', 'iPhone 16 Plus', 'Apple', [77.8, 160.9], { radius: 0.16, inset: 0.044, band: 0.016, cutout: 'island', buttons: 'iphone-control', colors: [
    { name: 'Ultramarine', v: '#8594e6' }, { name: 'Teal', v: '#93c5bf' }, { name: 'Pink', v: '#f0bcd2' }, { name: 'White', v: '#f3f2ee' }, { name: 'Black', v: '#2e2e30' },
  ] }),
  ph('iphone-16e', 'iPhone 16e', 'Apple', [71.5, 146.7], { radius: 0.15, inset: 0.05, band: 0.016, cutout: 'notch', buttons: 'iphone-action', colors: [
    { name: 'Black', v: '#2e2e30' }, { name: 'White', v: '#f3f2ee' },
  ] }),
  ph('iphone-15-pro-max', 'iPhone 15 Pro Max', 'Apple', [76.7, 159.9], { radius: 0.16, inset: 0.036, band: 0.014, cutout: 'island', buttons: 'iphone-action', colors: [
    { name: 'Natural Titanium', v: '#a8a39a' }, { name: 'Blue Titanium', v: '#3f4a5a' }, { name: 'White Titanium', v: '#e4e2dd' }, { name: 'Black Titanium', v: '#3a3a3c' },
  ] }),
  ph('iphone-15', 'iPhone 15', 'Apple', [71.6, 147.6], { radius: 0.165, inset: 0.046, band: 0.016, cutout: 'island', buttons: 'iphone', colors: [
    { name: 'Black', v: '#3b3d40' }, { name: 'Blue', v: '#d5e0e8' }, { name: 'Green', v: '#dbe5d3' }, { name: 'Yellow', v: '#f4ecc8' }, { name: 'Pink', v: '#f2d8dc' },
  ] }),
  ph('iphone-15-plus', 'iPhone 15 Plus', 'Apple', [77.8, 160.9], { radius: 0.16, inset: 0.044, band: 0.016, cutout: 'island', buttons: 'iphone', colors: [
    { name: 'Black', v: '#3b3d40' }, { name: 'Blue', v: '#d5e0e8' }, { name: 'Green', v: '#dbe5d3' }, { name: 'Yellow', v: '#f4ecc8' }, { name: 'Pink', v: '#f2d8dc' },
  ] }),
  ph('iphone-14-pro', 'iPhone 14 Pro', 'Apple', [71.5, 147.5], { radius: 0.165, inset: 0.042, band: 0.016, cutout: 'island', buttons: 'iphone', colors: [
    { name: 'Deep Purple', v: '#594f63' }, { name: 'Gold', v: '#f4e8ce' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Space Black', v: '#403e3d' },
  ] }),
  ph('iphone-14-pro-max', 'iPhone 14 Pro Max', 'Apple', [77.6, 160.7], { radius: 0.16, inset: 0.04, band: 0.016, cutout: 'island', buttons: 'iphone', colors: [
    { name: 'Deep Purple', v: '#594f63' }, { name: 'Gold', v: '#f4e8ce' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Space Black', v: '#403e3d' },
  ] }),
  ph('iphone-14-plus', 'iPhone 14 Plus', 'Apple', [78.1, 160.8], { radius: 0.15, inset: 0.048, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Midnight', v: '#2c2f36' }, { name: 'Starlight', v: '#ece4d6' }, { name: 'Blue', v: '#a6c1dd' }, { name: 'Purple', v: '#d9cde3' }, { name: 'Red', v: '#a8222a' }, { name: 'Yellow', v: '#f3e08a' },
  ] }),
  ph('iphone-13-pro', 'iPhone 13 Pro', 'Apple', [71.5, 146.7], { radius: 0.15, inset: 0.05, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Graphite', v: '#54524f' }, { name: 'Gold', v: '#f6e4c6' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Sierra Blue', v: '#a7c1d9' }, { name: 'Alpine Green', v: '#576856' },
  ] }),
  ph('iphone-13-pro-max', 'iPhone 13 Pro Max', 'Apple', [78.1, 160.8], { radius: 0.15, inset: 0.048, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Graphite', v: '#54524f' }, { name: 'Gold', v: '#f6e4c6' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Sierra Blue', v: '#a7c1d9' }, { name: 'Alpine Green', v: '#576856' },
  ] }),
  ph('iphone-13-mini', 'iPhone 13 mini / 12 mini', 'Apple', [64.2, 131.5], { radius: 0.155, inset: 0.055, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Midnight', v: '#2c2f36' }, { name: 'Starlight', v: '#ece4d6' }, { name: 'Blue', v: '#3e5d7a' }, { name: 'Pink', v: '#f5d9d3' }, { name: 'Red', v: '#a8222a' },
  ] }),
  ph('iphone-12-pro-max', 'iPhone 12 Pro Max', 'Apple', [78.1, 160.8], { radius: 0.145, inset: 0.05, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Graphite', v: '#54524f' }, { name: 'Gold', v: '#f6e4c6' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Pacific Blue', v: '#2d4e5f' },
  ] }),
  ph('iphone-11-pro', 'iPhone 11 Pro', 'Apple', [71.4, 144], { radius: 0.16, inset: 0.05, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Midnight Green', v: '#4e5851' }, { name: 'Space Gray', v: '#3b3c3e' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Gold', v: '#f3dcc1' },
  ] }),
  ph('iphone-11-pro-max', 'iPhone 11 Pro Max / XS Max', 'Apple', [77.8, 158], { radius: 0.155, inset: 0.048, band: 0.016, cutout: 'notch', buttons: 'iphone', colors: [
    { name: 'Midnight Green', v: '#4e5851' }, { name: 'Space Gray', v: '#3b3c3e' }, { name: 'Silver', v: '#e3e4e5' }, { name: 'Gold', v: '#f3dcc1' },
  ] }),

  // ---- more Samsung ----
  ph('galaxy-s25-plus', 'Galaxy S25+', 'Samsung', [75.8, 158.4], { radius: 0.135, inset: 0.028, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: S25 }),
  ph('galaxy-s25-edge', 'Galaxy S25 Edge', 'Samsung', [75.6, 158.2], { radius: 0.13, inset: 0.028, band: 0.01, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Titanium Silver', v: '#c9cbcd' }, { name: 'Titanium Jetblack', v: '#1f2022' }, { name: 'Titanium Icyblue', v: '#bcd3e6' },
  ] }),
  ph('galaxy-s24-ultra', 'Galaxy S24 Ultra', 'Samsung', [79, 162.3], { radius: 0.06, inset: 0.026, band: 0.01, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Titanium Gray', v: '#8c8b88' }, { name: 'Titanium Black', v: '#2e2f31' }, { name: 'Titanium Violet', v: '#4f4a5c' }, { name: 'Titanium Yellow', v: '#ece0b2' },
  ] }),
  ph('galaxy-s24-plus', 'Galaxy S24+', 'Samsung', [75.9, 158.5], { radius: 0.135, inset: 0.03, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: S24 }),
  ph('galaxy-s24', 'Galaxy S24', 'Samsung', [70.6, 147], { radius: 0.14, inset: 0.032, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: S24 }),
  ph('galaxy-s24-fe', 'Galaxy S24 FE', 'Samsung', [77.3, 162], { radius: 0.13, inset: 0.042, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Blue', v: '#3e5d8a' }, { name: 'Graphite', v: '#3a3b3d' }, { name: 'Gray', v: '#b4b6b8' }, { name: 'Mint', v: '#cfe3d3' }, { name: 'Yellow', v: '#f1e4a2' },
  ] }),
  ph('galaxy-s23-ultra', 'Galaxy S23 Ultra', 'Samsung', [78.1, 163.4], { radius: 0.07, inset: 0.026, band: 0.01, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Phantom Black', v: '#25262a' }, { name: 'Cream', v: '#ebe3d3' }, { name: 'Green', v: '#3f4d42' }, { name: 'Lavender', v: '#d9cfe3' },
  ] }),
  ph('galaxy-s23', 'Galaxy S23', 'Samsung', [70.9, 146.3], { radius: 0.14, inset: 0.034, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Phantom Black', v: '#25262a' }, { name: 'Cream', v: '#ebe3d3' }, { name: 'Green', v: '#3f4d42' }, { name: 'Lavender', v: '#d9cfe3' },
  ] }),
  ph('galaxy-z-fold7', 'Galaxy Z Fold7 (open)', 'Samsung', [143.2, 158.4], { radius: 0.05, inset: 0.02, band: 0.01, cutout: 'punch-right', buttons: 'samsung', crease: 'vertical', colors: [
    { name: 'Blue Shadow', v: '#3a4a64' }, { name: 'Silver Shadow', v: '#c9cbcd' }, { name: 'Jetblack', v: '#1f2022' }, { name: 'Mint', v: '#cfe6d6' },
  ] }),
  ph('galaxy-z-flip7', 'Galaxy Z Flip7 (open)', 'Samsung', [75.2, 166.7], { radius: 0.13, inset: 0.028, band: 0.012, cutout: 'punch', buttons: 'samsung', crease: 'horizontal', colors: [
    { name: 'Blue Shadow', v: '#3a4a64' }, { name: 'Jetblack', v: '#1f2022' }, { name: 'Coralred', v: '#e0685c' }, { name: 'Mint', v: '#cfe6d6' },
  ] }),
  ph('galaxy-a36', 'Galaxy A36', 'Samsung', [78.2, 162.9], { radius: 0.13, inset: 0.046, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: A_SERIES }),
  ph('galaxy-a55', 'Galaxy A55', 'Samsung', [77.4, 161.1], { radius: 0.13, inset: 0.048, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Awesome Navy', v: '#2c3546' }, { name: 'Awesome Iceblue', v: '#bcd3e6' }, { name: 'Awesome Lilac', v: '#d9cfe3' }, { name: 'Awesome Lemon', v: '#f1e9a8' },
  ] }),
  ph('galaxy-a35', 'Galaxy A35', 'Samsung', [78, 161.7], { radius: 0.13, inset: 0.05, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Awesome Navy', v: '#2c3546' }, { name: 'Awesome Iceblue', v: '#bcd3e6' }, { name: 'Awesome Lilac', v: '#d9cfe3' }, { name: 'Awesome Lemon', v: '#f1e9a8' },
  ] }),
  ph('galaxy-a26', 'Galaxy A26', 'Samsung', [77.5, 164], { radius: 0.12, inset: 0.05, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: A_SERIES }),
  ph('galaxy-a16', 'Galaxy A16', 'Samsung', [77.9, 164.4], { radius: 0.12, inset: 0.055, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Black', v: '#25262a' }, { name: 'Gray', v: '#9a9c9e' }, { name: 'Light Green', v: '#cfe3d3' }, { name: 'Gold', v: '#eadcc2' },
  ] }),
  ph('galaxy-a06', 'Galaxy A06', 'Samsung', [77.3, 167.3], { radius: 0.11, inset: 0.06, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Black', v: '#25262a' }, { name: 'Gold', v: '#eadcc2' }, { name: 'Light Blue', v: '#bcd3e6' },
  ] }),

  // ---- more Google ----
  ph('pixel-10-pro', 'Pixel 10 Pro', 'Google', [72, 152.8], { radius: 0.15, inset: 0.033, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: PIXEL10P }),
  ph('pixel-10-pro-xl', 'Pixel 10 Pro XL', 'Google', [76.6, 162.8], { radius: 0.14, inset: 0.031, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: PIXEL10P }),
  ph('pixel-10', 'Pixel 10', 'Google', [72, 152.8], { radius: 0.15, inset: 0.038, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Frost', v: '#d9e4ec' }, { name: 'Indigo', v: '#3c4a7a' }, { name: 'Lemongrass', v: '#dfe39a' },
  ] }),
  ph('pixel-10-pro-fold', 'Pixel 10 Pro Fold (open)', 'Google', [150.4, 155.2], { radius: 0.06, inset: 0.028, band: 0.01, cutout: 'punch-right', buttons: 'pixel', crease: 'vertical', colors: [
    { name: 'Moonstone', v: '#7e8790' }, { name: 'Jade', v: '#d9e5d6' },
  ] }),
  ph('pixel-9', 'Pixel 9', 'Google', [72, 152.8], { radius: 0.15, inset: 0.038, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Porcelain', v: '#ece6dc' }, { name: 'Wintergreen', v: '#cfe3d3' }, { name: 'Peony', v: '#f2b8cf' },
  ] }),
  ph('pixel-9a', 'Pixel 9a', 'Google', [73.3, 154.7], { radius: 0.14, inset: 0.05, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Porcelain', v: '#ece6dc' }, { name: 'Iris', v: '#b9b6e0' }, { name: 'Peony', v: '#f2b8cf' },
  ] }),
  ph('pixel-8-pro', 'Pixel 8 Pro', 'Google', [76.5, 162.6], { radius: 0.13, inset: 0.032, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Porcelain', v: '#ece6dc' }, { name: 'Bay', v: '#9cbfe0' },
  ] }),
  ph('pixel-8', 'Pixel 8', 'Google', [70.8, 150.5], { radius: 0.15, inset: 0.042, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Hazel', v: '#8e958b' }, { name: 'Rose', v: '#efcfca' }, { name: 'Mint', v: '#cfe6d6' },
  ] }),
  ph('pixel-8a', 'Pixel 8a', 'Google', [72.7, 152.1], { radius: 0.15, inset: 0.05, band: 0.013, cutout: 'punch', buttons: 'pixel', colors: [
    { name: 'Obsidian', v: '#2a2b2d' }, { name: 'Porcelain', v: '#ece6dc' }, { name: 'Bay', v: '#9cbfe0' }, { name: 'Aloe', v: '#cfe3a8' },
  ] }),

  // ---- OnePlus / Nothing ----
  ph('oneplus-13r', 'OnePlus 13R', 'OnePlus', [75.8, 161.7], { radius: 0.13, inset: 0.03, band: 0.012, cutout: 'punch', buttons: 'oneplus', colors: [
    { name: 'Astral Trail', v: '#d9d6cf' }, { name: 'Nebula Noir', v: '#1d1e22' },
  ] }),
  ph('oneplus-12', 'OnePlus 12', 'OnePlus', [75.8, 164.3], { radius: 0.13, inset: 0.03, band: 0.012, cutout: 'punch-left', buttons: 'oneplus', colors: [
    { name: 'Silky Black', v: '#1d1e22' }, { name: 'Flowy Emerald', v: '#2f5a4a' },
  ] }),
  ph('oneplus-nord-4', 'OnePlus Nord 4', 'OnePlus', [75, 162.6], { radius: 0.13, inset: 0.034, band: 0.012, cutout: 'punch', buttons: 'oneplus', colors: [
    { name: 'Obsidian Midnight', v: '#1f2024' }, { name: 'Oasis Green', v: '#a8c3b0' }, { name: 'Mercurial Silver', v: '#c9cbcd' },
  ] }),
  ph('nothing-phone-3', 'Nothing Phone (3)', 'Nothing', [75.6, 160.6], { radius: 0.13, inset: 0.034, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: NOTHING }),
  ph('nothing-phone-3a', 'Nothing Phone (3a)', 'Nothing', [77.5, 163.5], { radius: 0.13, inset: 0.04, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: NOTHING }),
  ph('nothing-phone-2', 'Nothing Phone (2)', 'Nothing', [76.4, 162.1], { radius: 0.13, inset: 0.034, band: 0.012, cutout: 'punch-left', buttons: 'samsung', colors: [
    { name: 'White', v: '#ecebe8' }, { name: 'Dark Grey', v: '#3a3b3d' },
  ] }),
  ph('cmf-phone-2-pro', 'CMF Phone 2 Pro', 'Nothing', [78, 164], { radius: 0.12, inset: 0.045, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Black', v: '#25262a' }, { name: 'White', v: '#ecebe8' }, { name: 'Orange', v: '#e46a2e' }, { name: 'Light Green', v: '#cfe3a8' },
  ] }),

  // ---- Xiaomi / Redmi / POCO ----
  ph('xiaomi-15-ultra', 'Xiaomi 15 Ultra', 'Xiaomi', [75.3, 161.3], { radius: 0.13, inset: 0.028, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Black', v: '#1f2022' }, { name: 'White', v: '#ecebe8' }, { name: 'Silver Chrome', v: '#bfc1c3' },
  ] }),
  ph('xiaomi-15', 'Xiaomi 15', 'Xiaomi', [71.2, 152.3], { radius: 0.14, inset: 0.03, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Black', v: '#1f2022' }, { name: 'White', v: '#ecebe8' }, { name: 'Green', v: '#a8c3b0' },
  ] }),
  ph('xiaomi-14t-pro', 'Xiaomi 14T Pro', 'Xiaomi', [75.1, 160.4], { radius: 0.13, inset: 0.032, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Titan Black', v: '#25262a' }, { name: 'Titan Gray', v: '#8c8d8f' }, { name: 'Titan Blue', v: '#3e5d7a' },
  ] }),
  ph('redmi-note-14-pro', 'Redmi Note 14 Pro', 'Xiaomi', [74.4, 162.3], { radius: 0.13, inset: 0.036, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Midnight Black', v: '#1f2022' }, { name: 'Ocean Blue', v: '#3e6a8a' }, { name: 'Lavender Purple', v: '#c9bde0' },
  ] }),
  ph('redmi-note-14', 'Redmi Note 14', 'Xiaomi', [75.8, 163.3], { radius: 0.12, inset: 0.045, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Midnight Black', v: '#1f2022' }, { name: 'Mist Purple', v: '#c9bde0' }, { name: 'Lime Green', v: '#cfe3a8' },
  ] }),
  ph('redmi-14c', 'Redmi 14C', 'Xiaomi', [77.8, 171.9], { radius: 0.11, inset: 0.055, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Midnight Black', v: '#1f2022' }, { name: 'Sage Green', v: '#b9c4a8' }, { name: 'Dreamy Purple', v: '#c9bde0' },
  ] }),
  ph('poco-x7-pro', 'POCO X7 Pro', 'Xiaomi', [75.2, 160.8], { radius: 0.13, inset: 0.034, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Black', v: '#1f2022' }, { name: 'Yellow', v: '#ecd34a' }, { name: 'Green', v: '#4e6a52' },
  ] }),

  // ---- Tecno ----
  ph('tecno-camon-40-pro', 'Tecno Camon 40 Pro', 'Tecno', [74.9, 163.7], { radius: 0.13, inset: 0.034, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Galaxy Black', v: '#1f2022' }, { name: 'Glacier White', v: '#ecebe8' }, { name: 'Emerald Lake Green', v: '#2f5a4a' },
  ] }),
  ph('tecno-camon-30', 'Tecno Camon 30', 'Tecno', [75.6, 164.8], { radius: 0.12, inset: 0.04, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Basaltic Dark', v: '#25262a' }, { name: 'Uyuni Salt White', v: '#ecebe8' }, { name: 'Lake Green', v: '#a8c3b0' },
  ] }),
  ph('tecno-spark-40-pro', 'Tecno Spark 40 Pro', 'Tecno', [74.8, 164.3], { radius: 0.12, inset: 0.042, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Ink Black', v: '#1f2022' }, { name: 'Lake Blue', v: '#9cbfe0' }, { name: 'Moonlit Titanium', v: '#c9cbcd' },
  ] }),
  ph('tecno-spark-30', 'Tecno Spark 30', 'Tecno', [76.4, 168.6], { radius: 0.11, inset: 0.055, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Orbit Black', v: '#1f2022' }, { name: 'Orbit White', v: '#ecebe8' }, { name: 'Astral Blue', v: '#3e5d8a' },
  ] }),
  ph('tecno-pova-7-pro', 'Tecno Pova 7 Pro', 'Tecno', [75.6, 164.6], { radius: 0.12, inset: 0.04, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Dynamic Grey', v: '#55575a' }, { name: 'Neon Cyan', v: '#7fd9d6' }, { name: 'Geek Black', v: '#1f2022' },
  ] }),
  ph('tecno-phantom-v-fold2', 'Tecno Phantom V Fold2 (open)', 'Tecno', [140.4, 159], { radius: 0.05, inset: 0.022, band: 0.01, cutout: 'punch-right', buttons: 'samsung', crease: 'vertical', colors: [
    { name: 'Karst Green', v: '#2f5a4a' }, { name: 'Rippling Blue', v: '#3e6a8a' },
  ] }),
  ph('tecno-phantom-v-flip2', 'Tecno Phantom V Flip2 (open)', 'Tecno', [74.4, 171.7], { radius: 0.13, inset: 0.03, band: 0.012, cutout: 'punch', buttons: 'samsung', crease: 'horizontal', colors: [
    { name: 'Travertine Green', v: '#b9c4a8' }, { name: 'Moondust Grey', v: '#8c8d8f' },
  ] }),

  // ---- Infinix ----
  ph('infinix-note-50-pro', 'Infinix Note 50 Pro', 'Infinix', [74.5, 162.6], { radius: 0.13, inset: 0.036, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Titanium Grey', v: '#7e8083' }, { name: 'Enchanted Purple', v: '#b9a5d6' }, { name: 'Racing Edition', v: '#d8d9db' },
  ] }),
  ph('infinix-note-40-pro', 'Infinix Note 40 Pro', 'Infinix', [74.6, 164.3], { radius: 0.13, inset: 0.036, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Obsidian Black', v: '#1f2022' }, { name: 'Titan Gold', v: '#dcc8a0' }, { name: 'Vintage Green', v: '#4e6a52' },
  ] }),
  ph('infinix-zero-40', 'Infinix Zero 40', 'Infinix', [75, 164.6], { radius: 0.13, inset: 0.034, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Rock Black', v: '#25262a' }, { name: 'Moving Titanium', v: '#c9c3b6' }, { name: 'Violet Garden', v: '#b9a5d6' },
  ] }),
  ph('infinix-gt-20-pro', 'Infinix GT 20 Pro', 'Infinix', [75.4, 164.3], { radius: 0.12, inset: 0.036, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Mecha Silver', v: '#c9cbcd' }, { name: 'Mecha Orange', v: '#e46a2e' }, { name: 'Mecha Blue', v: '#2f4a8a' },
  ] }),
  ph('infinix-hot-50', 'Infinix Hot 50', 'Infinix', [75.5, 165.7], { radius: 0.12, inset: 0.05, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Sleek Black', v: '#1f2022' }, { name: 'Titanium Grey', v: '#8c8d8f' }, { name: 'Dreamy Purple', v: '#c9bde0' }, { name: 'Sage Green', v: '#b9c4a8' },
  ] }),
  ph('infinix-smart-9', 'Infinix Smart 9', 'Infinix', [77, 168.5], { radius: 0.11, inset: 0.06, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Metallic Black', v: '#25262a' }, { name: 'Neo Titanium', v: '#c9c3b6' }, { name: 'Mint Green', v: '#cfe6d6' },
  ] }),

  // ---- itel ----
  ph('itel-s25-ultra', 'itel S25 Ultra', 'itel', [74.9, 163.4], { radius: 0.12, inset: 0.038, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Meteor Black', v: '#1f2022' }, { name: 'Titanium Gray', v: '#8c8d8f' }, { name: 'Glacier Blue', v: '#9cbfe0' },
  ] }),
  ph('itel-s24', 'itel S24', 'itel', [76.6, 167.8], { radius: 0.11, inset: 0.05, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Starry Black', v: '#1f2022' }, { name: 'Dawn White', v: '#ecebe8' }, { name: 'Mint Green', v: '#cfe6d6' },
  ] }),
  ph('itel-p55', 'itel P55', 'itel', [76.6, 168.4], { radius: 0.11, inset: 0.055, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Moonlit Black', v: '#1f2022' }, { name: 'Galaxy Blue', v: '#3e5d8a' }, { name: 'Mint Green', v: '#cfe6d6' },
  ] }),
  ph('itel-a70', 'itel A70', 'itel', [76, 167.9], { radius: 0.11, inset: 0.06, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Starlish Black', v: '#1f2022' }, { name: 'Brilliant Gold', v: '#e6d3a8' }, { name: 'Azure Blue', v: '#9cbfe0' },
  ] }),

  // ---- Oppo / Vivo / realme / Huawei / Motorola ----
  ph('oppo-find-x8-pro', 'Oppo Find X8 Pro', 'Oppo', [76.7, 162.3], { radius: 0.13, inset: 0.028, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Space Black', v: '#1f2022' }, { name: 'Pearl White', v: '#ecebe8' },
  ] }),
  ph('oppo-reno-13', 'Oppo Reno13', 'Oppo', [74.7, 157.9], { radius: 0.13, inset: 0.034, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Midnight Black', v: '#1f2022' }, { name: 'Luminous Blue', v: '#9cbfe0' }, { name: 'Plume White', v: '#ecebe8' },
  ] }),
  ph('oppo-a3-pro', 'Oppo A3 Pro', 'Oppo', [75.9, 162.7], { radius: 0.12, inset: 0.05, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Moonlight Purple', v: '#c9bde0' }, { name: 'Starry Black', v: '#1f2022' },
  ] }),
  ph('vivo-x200-pro', 'vivo X200 Pro', 'vivo', [75.95, 162.4], { radius: 0.13, inset: 0.028, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Cosmos Black', v: '#1f2022' }, { name: 'Titanium Grey', v: '#8c8d8f' },
  ] }),
  ph('vivo-v50', 'vivo V50', 'vivo', [74.95, 163.3], { radius: 0.13, inset: 0.034, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Titanium Grey', v: '#8c8d8f' }, { name: 'Rose Red', v: '#d86a78' }, { name: 'Starry Blue', v: '#3e5d8a' },
  ] }),
  ph('realme-14-pro-plus', 'realme 14 Pro+', 'realme', [74.9, 163.5], { radius: 0.13, inset: 0.032, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Pearl White', v: '#ecebe8' }, { name: 'Suede Grey', v: '#8c8d8f' },
  ] }),
  ph('huawei-pura-70-pro', 'Huawei Pura 70 Pro', 'Huawei', [75.5, 162.6], { radius: 0.13, inset: 0.028, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Black', v: '#1f2022' }, { name: 'White', v: '#ecebe8' }, { name: 'Pink', v: '#efcfd6' },
  ] }),
  ph('motorola-edge-50-pro', 'Motorola Edge 50 Pro', 'Motorola', [72.4, 161.2], { radius: 0.13, inset: 0.03, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Black Beauty', v: '#1f2022' }, { name: 'Luxe Lavender', v: '#b9a5d6' }, { name: 'Moonlight Pearl', v: '#ecebe8' },
  ] }),
  ph('moto-g85', 'Moto G85', 'Motorola', [73.1, 161.9], { radius: 0.13, inset: 0.036, band: 0.012, cutout: 'punch', buttons: 'samsung', colors: [
    { name: 'Olive Green', v: '#4e6a52' }, { name: 'Cobalt Blue', v: '#2f4a8a' }, { name: 'Urban Grey', v: '#8c8d8f' },
  ] }),
  ph('motorola-razr-50-ultra', 'Motorola razr 50 Ultra (open)', 'Motorola', [74, 171.4], { radius: 0.13, inset: 0.03, band: 0.012, cutout: 'punch', buttons: 'samsung', crease: 'horizontal', colors: [
    { name: 'Midnight Blue', v: '#2c3546' }, { name: 'Spring Green', v: '#b9c4a8' }, { name: 'Peach Fuzz', v: '#f2b48f' },
  ] }),

  // ---------- tablets ----------
  tab('ipad-pro-13', 'iPad Pro 13"', 'Apple', [215.5, 281.6], { radius: 0.085, inset: 0.044, colors: [{ name: 'Space Black', v: '#2b2b2d' }, { name: 'Silver', v: '#dfe0e2' }] }),
  tab('ipad-pro-11', 'iPad Pro 11"', 'Apple', [177.5, 249.7], { radius: 0.1, inset: 0.05, colors: [{ name: 'Space Black', v: '#2b2b2d' }, { name: 'Silver', v: '#dfe0e2' }] }),
  tab('ipad-air-11', 'iPad Air 11"', 'Apple', [178.5, 247.6], { radius: 0.1, inset: 0.056, colors: [
    { name: 'Space Gray', v: '#6c6d71' }, { name: 'Blue', v: '#9fb6cb' }, { name: 'Purple', v: '#b9b1d2' }, { name: 'Starlight', v: '#e6dfd0' },
  ] }),
  tab('ipad-mini', 'iPad mini', 'Apple', [134.8, 195.4], { radius: 0.12, inset: 0.062, colors: [
    { name: 'Space Gray', v: '#6c6d71' }, { name: 'Blue', v: '#9fb6cb' }, { name: 'Purple', v: '#b9b1d2' }, { name: 'Starlight', v: '#e6dfd0' },
  ] }),
  tab('galaxy-tab-s10', 'Galaxy Tab S10+', 'Samsung', [185.4, 285.4], { radius: 0.05, inset: 0.04, colors: [{ name: 'Moonstone Gray', v: '#5a5d63' }, { name: 'Platinum Silver', v: '#d6d7d9' }] }),

  tab('ipad-air-13', 'iPad Air 13"', 'Apple', [214.9, 280.6], { radius: 0.085, inset: 0.046, colors: [
    { name: 'Space Gray', v: '#6c6d71' }, { name: 'Blue', v: '#9fb6cb' }, { name: 'Purple', v: '#b9b1d2' }, { name: 'Starlight', v: '#e6dfd0' },
  ] }),
  tab('ipad-11', 'iPad (A16)', 'Apple', [179.5, 248.6], { radius: 0.1, inset: 0.07, colors: [
    { name: 'Silver', v: '#dfe0e2' }, { name: 'Blue', v: '#9fc3dd' }, { name: 'Pink', v: '#efc3c8' }, { name: 'Yellow', v: '#efe08a' },
  ] }),
  tab('ipad-pro-12-9', 'iPad Pro 12.9" (older)', 'Apple', [214.9, 280.6], { radius: 0.085, inset: 0.05, colors: [{ name: 'Space Gray', v: '#6c6d71' }, { name: 'Silver', v: '#dfe0e2' }] }),
  tab('galaxy-tab-s10-ultra', 'Galaxy Tab S10 Ultra', 'Samsung', [208.6, 326.4], { radius: 0.05, inset: 0.035, colors: [{ name: 'Moonstone Gray', v: '#5a5d63' }, { name: 'Platinum Silver', v: '#d6d7d9' }] }),
  tab('galaxy-tab-s9-fe', 'Galaxy Tab S9 FE', 'Samsung', [165.8, 254.3], { radius: 0.06, inset: 0.06, colors: [
    { name: 'Gray', v: '#5a5d63' }, { name: 'Silver', v: '#d6d7d9' }, { name: 'Mint', v: '#cfe6d6' }, { name: 'Lavender', v: '#d9cfe3' },
  ] }),
  tab('galaxy-tab-a9-plus', 'Galaxy Tab A9+', 'Samsung', [168.7, 257.1], { radius: 0.06, inset: 0.07, colors: [{ name: 'Graphite', v: '#3a3b3d' }, { name: 'Silver', v: '#d6d7d9' }, { name: 'Navy', v: '#2c3546' }] }),
  tab('pixel-tablet', 'Pixel Tablet', 'Google', [169, 258], { radius: 0.08, inset: 0.075, colors: [{ name: 'Porcelain', v: '#ece6dc' }, { name: 'Hazel', v: '#8e958b' }] }),
  tab('xiaomi-pad-7', 'Xiaomi Pad 7', 'Xiaomi', [173.4, 251.2], { radius: 0.07, inset: 0.05, colors: [{ name: 'Graphite Gray', v: '#3a3b3d' }, { name: 'Sage Green', v: '#b9c4a8' }, { name: 'Blue', v: '#9cbfe0' }] }),
  tab('surface-pro-11', 'Surface Pro 11', 'Microsoft', [209, 287], { radius: 0.035, inset: 0.05, colors: [
    { name: 'Platinum', v: '#d6d7d9' }, { name: 'Black', v: '#25262a' }, { name: 'Sapphire', v: '#2f4a6a' }, { name: 'Dune', v: '#cbbca0' },
  ] }),
  tab('tecno-megapad-11', 'Tecno MegaPad 11', 'Tecno', [166, 256], { radius: 0.06, inset: 0.065, colors: [{ name: 'Space Grey', v: '#55575a' }, { name: 'Glacier Blue', v: '#9cbfe0' }] }),
  tab('infinix-xpad', 'Infinix XPAD', 'Infinix', [164.2, 257], { radius: 0.06, inset: 0.065, colors: [{ name: 'Titan Gold', v: '#dcc8a0' }, { name: 'Stellar Grey', v: '#55575a' }, { name: 'Frost Blue', v: '#9cbfe0' }] }),
  tab('lenovo-tab-p12', 'Lenovo Tab P12', 'Lenovo', [190, 293.4], { radius: 0.05, inset: 0.05, colors: [{ name: 'Storm Grey', v: '#55575a' }] }),

  // ---------- laptops ----------
  { id: 'macbook-pro-14', name: 'MacBook Pro 14"', brand: 'Apple', device: 'laptop', screen: 1.54, notch: true, size: 0.95, colors: [{ name: 'Space Black', v: '#2b2b2d' }, { name: 'Silver', v: '#d4d5d8' }] },
  { id: 'macbook-pro-16', name: 'MacBook Pro 16"', brand: 'Apple', device: 'laptop', screen: 1.55, notch: true, size: 1.1, colors: [{ name: 'Space Black', v: '#2b2b2d' }, { name: 'Silver', v: '#d4d5d8' }] },
  { id: 'macbook-air-13', name: 'MacBook Air 13"', brand: 'Apple', device: 'laptop', screen: 1.54, notch: true, size: 0.9, colors: [
    { name: 'Midnight', v: '#2e3643' }, { name: 'Starlight', v: '#e2dbcb' }, { name: 'Silver', v: '#d4d5d8' }, { name: 'Sky Blue', v: '#c3d3df' },
  ] },

  lap('macbook-air-15', 'MacBook Air 15"', 'Apple', 1.545, true, 1.05, [
    { name: 'Midnight', v: '#2e3643' }, { name: 'Starlight', v: '#e2dbcb' }, { name: 'Silver', v: '#d4d5d8' }, { name: 'Sky Blue', v: '#c3d3df' },
  ]),
  lap('macbook-air-m1', 'MacBook Air 13" (M1)', 'Apple', 1.6, false, 0.9, [{ name: 'Space Gray', v: '#7d7e80' }, { name: 'Silver', v: '#d4d5d8' }, { name: 'Gold', v: '#e9d3c0' }]),
  lap('macbook-pro-13', 'MacBook Pro 13"', 'Apple', 1.6, false, 0.92, [{ name: 'Space Gray', v: '#7d7e80' }, { name: 'Silver', v: '#d4d5d8' }]),
  lap('dell-xps-13', 'Dell XPS 13', 'Dell', 1.6, false, 0.88, [{ name: 'Platinum', v: '#d6d7d9' }, { name: 'Graphite', v: '#3a3b3d' }]),
  lap('dell-xps-16', 'Dell XPS 16', 'Dell', 1.6, false, 1.1, [{ name: 'Platinum', v: '#d6d7d9' }, { name: 'Graphite', v: '#3a3b3d' }]),
  lap('surface-laptop-7', 'Surface Laptop 7', 'Microsoft', 1.5, false, 0.95, [
    { name: 'Platinum', v: '#d6d7d9' }, { name: 'Black', v: '#25262a' }, { name: 'Sapphire', v: '#2f4a6a' }, { name: 'Dune', v: '#cbbca0' },
  ]),
  lap('hp-spectre-x360-14', 'HP Spectre x360 14', 'HP', 1.6, false, 0.95, [{ name: 'Nightfall Black', v: '#25262a' }, { name: 'Slate Blue', v: '#3e5066' }]),
  lap('hp-pavilion-15', 'HP Pavilion 15', 'HP', 1.778, false, 1.05, [{ name: 'Natural Silver', v: '#c9cbcd' }, { name: 'Fog Blue', v: '#9cb0c4' }]),
  lap('thinkpad-x1-carbon', 'ThinkPad X1 Carbon', 'Lenovo', 1.6, false, 0.95, [{ name: 'Deep Black', v: '#1f2022' }]),
  lap('lenovo-yoga-slim-7', 'Lenovo Yoga Slim 7', 'Lenovo', 1.6, false, 0.95, [{ name: 'Luna Grey', v: '#8c8d8f' }, { name: 'Cosmic Blue', v: '#2c3546' }]),
  lap('asus-zenbook-14', 'ASUS Zenbook 14', 'ASUS', 1.6, false, 0.92, [{ name: 'Jasper Gray', v: '#55575a' }, { name: 'Ponder Blue', v: '#2c3546' }]),
  lap('galaxy-book5-pro', 'Galaxy Book5 Pro', 'Samsung', 1.6, false, 0.98, [{ name: 'Gray', v: '#55575a' }, { name: 'Silver', v: '#d6d7d9' }]),
  lap('razer-blade-16', 'Razer Blade 16', 'Razer', 1.6, false, 1.1, [{ name: 'Black', v: '#1a1a1c' }]),
  lap('chromebook', 'Chromebook', 'Google', 1.778, false, 0.95, [{ name: 'Silver', v: '#c9cbcd' }, { name: 'Charcoal', v: '#3a3b3d' }]),

  // ---------- desktops ----------
  { id: 'imac-24', name: 'iMac 24"', brand: 'Apple', device: 'desktop', screen: 1.778, chin: 0.085, bezel: '#ececee', size: 0.9, colors: [
    { name: 'Blue', v: '#9eb7d0' }, { name: 'Green', v: '#b3c6a6' }, { name: 'Pink', v: '#ebc5bf' }, { name: 'Silver', v: '#d7d8db' }, { name: 'Yellow', v: '#eed886' }, { name: 'Orange', v: '#eea77b' }, { name: 'Purple', v: '#b8acd5' },
  ] },
  { id: 'studio-display', name: 'Studio Display', brand: 'Apple', device: 'desktop', screen: 1.778, chin: 0, bezel: '#0a0a0c', size: 1, colors: [{ name: 'Silver', v: '#d7d8db' }] },

  { id: 'imac-27', name: 'iMac 27" (older)', brand: 'Apple', device: 'desktop', screen: 1.778, chin: 0.09, bezel: '#0a0a0c', size: 1.05, colors: [{ name: 'Silver', v: '#d7d8db' }] },
  { id: 'pro-display-xdr', name: 'Pro Display XDR', brand: 'Apple', device: 'desktop', screen: 1.778, chin: 0, bezel: '#0a0a0c', size: 1.15, colors: [{ name: 'Silver', v: '#d7d8db' }] },
  { id: 'dell-ultrasharp-27', name: 'Dell UltraSharp 27', brand: 'Dell', device: 'desktop', screen: 1.778, chin: 0, bezel: '#0a0a0c', size: 1, colors: [{ name: 'Silver', v: '#c9cbcd' }, { name: 'Black', v: '#1f2022' }] },
  { id: 'lg-ultrafine-5k', name: 'LG UltraFine 5K', brand: 'LG', device: 'desktop', screen: 1.778, chin: 0, bezel: '#0a0a0c', size: 1, colors: [{ name: 'Black', v: '#1f2022' }] },
  { id: 'samsung-odyssey-g9', name: 'Samsung Odyssey 49" ultrawide', brand: 'Samsung', device: 'desktop', screen: 3.556, chin: 0, bezel: '#0a0a0c', size: 1.3, colors: [{ name: 'Black', v: '#1f2022' }, { name: 'White', v: '#ecebe8' }] },
  { id: 'ultrawide-34', name: '34" ultrawide monitor', brand: 'Generic', device: 'desktop', screen: 2.37, chin: 0, bezel: '#0a0a0c', size: 1.2, colors: [{ name: 'Black', v: '#1f2022' }, { name: 'Silver', v: '#c9cbcd' }] },
  { id: 'surface-studio-2', name: 'Surface Studio 2+', brand: 'Microsoft', device: 'desktop', screen: 1.5, chin: 0, bezel: '#0a0a0c', size: 1.1, colors: [{ name: 'Platinum', v: '#d6d7d9' }] },

  // ---------- watches ----------
  { id: 'apple-watch-10', name: 'Apple Watch Series 10', brand: 'Apple', device: 'watch', round: false, size: 1, colors: [
    { name: 'Jet Black', v: '#141416' }, { name: 'Rose Gold', v: '#e6c4b5' }, { name: 'Silver', v: '#dcdcde' }, { name: 'Natural Titanium', v: '#a8a39a' },
  ] },
  { id: 'galaxy-watch-7', name: 'Galaxy Watch7', brand: 'Samsung', device: 'watch', round: true, size: 1, colors: [
    { name: 'Green', v: '#4e5a4c' }, { name: 'Silver', v: '#d0d2d4' }, { name: 'Cream', v: '#e8e1d3' },
  ] },
  { id: 'pixel-watch-3', name: 'Pixel Watch 3', brand: 'Google', device: 'watch', round: true, size: 0.95, colors: [
    { name: 'Matte Black', v: '#1f2022' }, { name: 'Polished Silver', v: '#dcdcde' }, { name: 'Champagne Gold', v: '#d8c3a0' },
  ] },
  { id: 'apple-watch-ultra-2', name: 'Apple Watch Ultra 2', brand: 'Apple', device: 'watch', round: false, size: 1.08, colors: [{ name: 'Natural Titanium', v: '#b9b3a8' }, { name: 'Black Titanium', v: '#2a2a2c' }] },
  { id: 'apple-watch-9', name: 'Apple Watch Series 9', brand: 'Apple', device: 'watch', round: false, size: 0.98, colors: [
    { name: 'Midnight', v: '#2c2f36' }, { name: 'Starlight', v: '#ece4d6' }, { name: 'Silver', v: '#dcdcde' }, { name: 'Pink', v: '#f2d3d1' }, { name: 'Red', v: '#a8222a' },
  ] },
  { id: 'apple-watch-se', name: 'Apple Watch SE', brand: 'Apple', device: 'watch', round: false, size: 0.95, colors: [{ name: 'Midnight', v: '#2c2f36' }, { name: 'Starlight', v: '#ece4d6' }, { name: 'Silver', v: '#dcdcde' }] },
  { id: 'galaxy-watch-ultra', name: 'Galaxy Watch Ultra', brand: 'Samsung', device: 'watch', round: true, size: 1.08, colors: [{ name: 'Titanium Gray', v: '#8c8b88' }, { name: 'Titanium White', v: '#e2e3e2' }, { name: 'Titanium Silver', v: '#c9cbcd' }] },
  { id: 'galaxy-watch-8-classic', name: 'Galaxy Watch8 Classic', brand: 'Samsung', device: 'watch', round: true, size: 1.05, colors: [{ name: 'Black', v: '#1f2022' }, { name: 'White', v: '#ecebe8' }] },
  { id: 'pixel-watch-4', name: 'Pixel Watch 4', brand: 'Google', device: 'watch', round: true, size: 0.97, colors: [{ name: 'Matte Black', v: '#1f2022' }, { name: 'Polished Silver', v: '#dcdcde' }, { name: 'Champagne Gold', v: '#d8c3a0' }] },
  { id: 'garmin-fenix-8', name: 'Garmin fenix 8', brand: 'Garmin', device: 'watch', round: true, size: 1.1, colors: [{ name: 'Slate Gray', v: '#55575a' }, { name: 'Titanium', v: '#b9b3a8' }] },
  { id: 'garmin-venu-3', name: 'Garmin Venu 3', brand: 'Garmin', device: 'watch', round: true, size: 1, colors: [{ name: 'Slate', v: '#3a3b3d' }, { name: 'Silver', v: '#dcdcde' }, { name: 'Soft Gold', v: '#e6cfb0' }] },
  { id: 'garmin-forerunner-265', name: 'Garmin Forerunner 265', brand: 'Garmin', device: 'watch', round: true, size: 0.98, colors: [{ name: 'Black', v: '#1f2022' }, { name: 'Whitestone', v: '#e2e3e2' }, { name: 'Aqua', v: '#7fc9cf' }] },
  { id: 'huawei-watch-gt-5', name: 'Huawei Watch GT 5', brand: 'Huawei', device: 'watch', round: true, size: 1.02, colors: [{ name: 'Black', v: '#1f2022' }, { name: 'Silver', v: '#dcdcde' }] },
  { id: 'fitbit-versa-4', name: 'Fitbit Versa 4', brand: 'Google', device: 'watch', round: false, size: 0.92, colors: [{ name: 'Black', v: '#1f2022' }, { name: 'Pink Sand', v: '#e9cfc6' }, { name: 'Waterfall Blue', v: '#9cbfe0' }] },
  { id: 'amazfit-gtr-4', name: 'Amazfit GTR 4', brand: 'Amazfit', device: 'watch', round: true, size: 1, colors: [{ name: 'Superspeed Black', v: '#1f2022' }, { name: 'Racetrack Grey', v: '#8c8d8f' }] },
]

const byId = new Map(MODELS.map((m) => [m.id, m]))

/** The model for a screen, if it is set and matches the screen's device type. */
export function modelOf(spec: { device: string; model?: string }): Model | undefined {
  const m = spec.model ? byId.get(spec.model) : undefined
  return m && m.device === spec.device ? m : undefined
}
