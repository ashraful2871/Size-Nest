import type { SizeChartValues } from "./components/SizeChartForm";

export type SizeChartTemplate = {
  id: string;
  name: string;
  description: string;
  values: SizeChartValues;
};

export const SIZE_CHART_TEMPLATES: SizeChartTemplate[] = [
  {
    id: "mens-tops",
    name: "Men's Tops",
    description: "T-shirts, shirts, hoodies",
    values: {
      title: "Men's Tops",
      unit: "cm",
      note: "Body measurements. Between sizes? Size up for a relaxed fit.",
      headers: ["Size", "Chest", "Waist", "Sleeve"],
      rows: [
        ["XS", "86-91", "71-76", "81"],
        ["S", "91-96", "76-81", "84"],
        ["M", "96-101", "81-86", "86"],
        ["L", "101-106", "86-91", "89"],
        ["XL", "106-111", "91-96", "91"],
        ["XXL", "111-116", "96-101", "94"],
      ],
      products: [],
    },
  },
  {
    id: "womens-clothing",
    name: "Women's Clothing",
    description: "Tops, dresses, skirts",
    values: {
      title: "Women's Clothing",
      unit: "cm",
      note: "Body measurements.",
      headers: ["Size", "Bust", "Waist", "Hip"],
      rows: [
        ["XS", "80-84", "62-66", "88-92"],
        ["S", "85-89", "67-71", "93-97"],
        ["M", "90-94", "72-76", "98-102"],
        ["L", "95-100", "77-82", "103-108"],
        ["XL", "101-106", "83-88", "109-114"],
      ],
      products: [],
    },
  },
  {
    id: "jeans-trousers",
    name: "Jeans & Trousers",
    description: "Denim, chinos, trousers",
    values: {
      title: "Jeans & Trousers",
      unit: "cm",
      note: "Size is the waist in inches. Inseam is for regular length.",
      headers: ["Size", "Waist", "Hip", "Inseam"],
      rows: [
        ["28", "71", "89", "81"],
        ["30", "76", "94", "81"],
        ["32", "81", "99", "81"],
        ["34", "86", "104", "81"],
        ["36", "91", "109", "81"],
        ["38", "97", "114", "81"],
      ],
      products: [],
    },
  },
  {
    id: "shoes",
    name: "Shoes",
    description: "EU sizes with US/UK",
    values: {
      title: "Shoes",
      unit: "cm",
      note: "Measure your foot from the heel to the longest toe.",
      headers: ["Size", "Foot length"],
      rows: [
        ["EU 39 / US 6.5 / UK 6", "24.6"],
        ["EU 40 / US 7 / UK 6.5", "25.3"],
        ["EU 41 / US 8 / UK 7.5", "26.0"],
        ["EU 42 / US 8.5 / UK 8", "26.7"],
        ["EU 43 / US 9.5 / UK 9", "27.3"],
        ["EU 44 / US 10 / UK 9.5", "28.0"],
        ["EU 45 / US 11 / UK 10.5", "28.7"],
      ],
      products: [],
    },
  },
  {
    id: "kids",
    name: "Kids",
    description: "Ages 2 to 13",
    values: {
      title: "Kids",
      unit: "cm",
      note: "Choose by height first. Body measurements.",
      headers: ["Size", "Height", "Chest", "Waist"],
      rows: [
        ["2-3 Y", "92-98", "53", "51"],
        ["4-5 Y", "104-110", "57", "53"],
        ["6-7 Y", "116-122", "61", "55"],
        ["8-9 Y", "128-134", "66", "58"],
        ["10-11 Y", "140-146", "71", "61"],
        ["12-13 Y", "152-158", "76", "64"],
      ],
      products: [],
    },
  },
  {
    id: "belts",
    name: "Belts",
    description: "Leather and fabric belts",
    values: {
      title: "Belts",
      unit: "cm",
      note: "Belt length is measured from the buckle to the middle hole.",
      headers: ["Size", "Waist", "Belt length"],
      rows: [
        ["S", "71-81", "95"],
        ["M", "81-91", "105"],
        ["L", "91-101", "115"],
        ["XL", "101-111", "125"],
      ],
      products: [],
    },
  },
];

export function getTemplate(id: string | null) {
  return SIZE_CHART_TEMPLATES.find((t) => t.id === id) ?? null;
}
