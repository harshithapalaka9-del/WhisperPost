(function (global) {
  "use strict";
  const items = [
    { id: "ruby-satin-bow-art", name: "Ruby satin bow · atelier", category: "Ribbons", src: "../assets/stickers/generated/ruby-satin-bow.png" },
    { id: "ivory-pearl-bow-art", name: "Ivory pearl bow · atelier", category: "Ribbons", src: "../assets/stickers/generated/ivory-pearl-bow.png" },
    { id: "lace-corner-art", name: "Ivory lace corner · atelier", category: "Decorative", src: "../assets/stickers/generated/ivory-lace-corner.png" },
    { id: "rose-garden-art", name: "Rose garden spray · atelier", category: "Florals", src: "../assets/stickers/generated/rose-garden-spray.png" },
    { id: "ruby-botanical-seal-art", name: "Ruby botanical seal · atelier", category: "Seals", src: "../assets/stickers/generated/ruby-botanical-seal.png" },
    { id: "fox-postal-art", name: "Fox postal messenger · atelier", category: "Characters", src: "../assets/stickers/generated/fox-postal-messenger.png" },
    { id: "owl-letter-art", name: "Owl letter keeper · atelier", category: "Characters", src: "../assets/stickers/generated/owl-letter-keeper.png" },
    { id: "butterfly-garden-art", name: "Storybook butterflies · atelier", category: "Florals", src: "../assets/stickers/generated/storybook-butterflies.png" },
    { id: "hedgehog-postal-art", name: "Hedgehog postal messenger · atelier", category: "Characters", src: "../assets/stickers/generated/hedgehog-postal-messenger.png" }
  ];

  const userItems = [
  {
    "id": "user-001",
    "name": "0E7Ef791522A259Ccbe3B414D1F2814C",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-001.webp",
    "sourceName": "0e7ef791522a259ccbe3b414d1f2814c-removebg-preview.png"
  },
  {
    "id": "user-002",
    "name": "1000 F 236412085 Rdo2Wzqsl18Jhh2Mgvfhfxp8Ymf",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-002.webp",
    "sourceName": "1000_F_236412085_RDO2WZQsL18JhH2MGvfHFxp8YmFimCq3-removebg-preview.png"
  },
  {
    "id": "user-003",
    "name": "Selected art 03",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-003.webp",
    "sourceName": "33.png"
  },
  {
    "id": "user-004",
    "name": "53A7Bdd40D859132Ea2902D0F88C0135",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-004.webp",
    "sourceName": "53a7bdd40d859132ea2902d0f88c0135-removebg-preview.png"
  },
  {
    "id": "user-005",
    "name": "6216E1Ce3C2908201C809F67148433E6 Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-005.webp",
    "sourceName": "6216e1ce3c2908201c809f67148433e6-Photoroom.png"
  },
  {
    "id": "user-006",
    "name": "B976B728C2De35B4Df8D27F21Cb53791",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-006.webp",
    "sourceName": "b976b728c2de35b4df8d27f21cb53791-removebg-preview.png"
  },
  {
    "id": "user-007",
    "name": "Baby Cute Cat Png",
    "category": "Animals",
    "src": "../assets/stickers/user/user-007.webp",
    "sourceName": "baby-cute-cat-png.webp"
  },
  {
    "id": "user-008",
    "name": "Blue Satin Bow With 191095 61435",
    "category": "Ribbons",
    "src": "../assets/stickers/user/user-008.webp",
    "sourceName": "blue-satin-bow-with-transparent-background_191095-61435.avif"
  },
  {
    "id": "user-009",
    "name": "Bow Clipart Transparent",
    "category": "Ribbons",
    "src": "../assets/stickers/user/user-009.webp",
    "sourceName": "bow-clipart-transparent.png"
  },
  {
    "id": "user-010",
    "name": "Cartoon Girl With Pink Sweater Pink",
    "category": "Ribbons",
    "src": "../assets/stickers/user/user-010.webp",
    "sourceName": "cartoon-girl-with-pink-sweater-pink-bow-her-hair_1177960-33231-Photoroom.png"
  },
  {
    "id": "user-011",
    "name": "Cb3554981427D85A2Dbf7C93B4A4240B Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-011.webp",
    "sourceName": "cb3554981427d85a2dbf7c93b4a4240b-Photoroom.png"
  },
  {
    "id": "user-012",
    "name": "Clouds Png Transparent Clipart",
    "category": "Celebrations",
    "src": "../assets/stickers/user/user-012.webp",
    "sourceName": "Clouds_PNG_Transparent_Clipart.png"
  },
  {
    "id": "user-013",
    "name": "Cute Bunny Holding A Love Letter",
    "category": "Animals",
    "src": "../assets/stickers/user/user-013.webp",
    "sourceName": "cute-bunny-holding-a-love-letter-kawaii-valentine-couple-illustration-sweet-animal-love-art-cozy-winter-characters-for-cards-stickers-kids-craft-design-png-removebg-preview.png"
  },
  {
    "id": "user-014",
    "name": "Cute Bunny Hugging Large Pink Rose",
    "category": "Florals",
    "src": "../assets/stickers/user/user-014.webp",
    "sourceName": "cute-bunny-hugging-large-pink-rose-soft-pastel-kawaii-illustration-with-romantic-floral-theme-coquette-style-for-valentine-and-spring-designs-png.webp"
  },
  {
    "id": "user-015",
    "name": "Cute Cartoon Girl Student Character On",
    "category": "Characters",
    "src": "../assets/stickers/user/user-015.webp",
    "sourceName": "cute-cartoon-girl-student-character-on-transparent-background-generative-ai-png-removebg-preview.png"
  },
  {
    "id": "user-016",
    "name": "Cute Doodle Hamster Cartoon Free Png",
    "category": "Animals",
    "src": "../assets/stickers/user/user-016.webp",
    "sourceName": "cute-doodle-hamster-cartoon-free-png.webp"
  },
  {
    "id": "user-017",
    "name": "Cute Lion Clipart Illustration Png",
    "category": "Animals",
    "src": "../assets/stickers/user/user-017.webp",
    "sourceName": "cute-lion-clipart-illustration-png.webp"
  },
  {
    "id": "user-018",
    "name": "Cute Little Baby Krishna Eating 260Nw",
    "category": "Characters",
    "src": "../assets/stickers/user/user-018.webp",
    "sourceName": "cute-little-baby-krishna-eating-260nw-2825926643-removebg-preview.png"
  },
  {
    "id": "user-019",
    "name": "D15466353B392637Ff96Eaf877796378",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-019.webp",
    "sourceName": "d15466353b392637ff96eaf877796378-removebg-preview.png"
  },
  {
    "id": "user-020",
    "name": "Decoration Clipart Cute 1",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-020.webp",
    "sourceName": "decoration-clipart-cute-1.png"
  },
  {
    "id": "user-021",
    "name": "Diwali Dress Isolated 1342618 6766 Photoroom",
    "category": "Celebrations",
    "src": "../assets/stickers/user/user-021.webp",
    "sourceName": "diwali-dress-isolated-transparent-background_1342618-6766-Photoroom.png"
  },
  {
    "id": "user-022",
    "name": "E26De87Dbdb9448D51B3Be624E06Dd73",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-022.webp",
    "sourceName": "e26de87dbdb9448d51b3be624e06dd73-removebg-preview.png"
  },
  {
    "id": "user-023",
    "name": "Fond Transparent Gribouillage Festival 99941",
    "category": "Celebrations",
    "src": "../assets/stickers/user/user-023.webp",
    "sourceName": "fond-transparent-gribouillage-festival_999419-2009-Photoroom.png"
  },
  {
    "id": "user-024",
    "name": "Girl Sitting And Waving Yzn03Pfl T",
    "category": "Characters",
    "src": "../assets/stickers/user/user-024.webp",
    "sourceName": "girl-sitting-and-waving-yzn03pfL_t-removebg-preview.png"
  },
  {
    "id": "user-025",
    "name": "Halloween Logo Png Clipart Background",
    "category": "Spooky",
    "src": "../assets/stickers/user/user-025.webp",
    "sourceName": "Halloween-Logo-PNG-Clipart-Background.png"
  },
  {
    "id": "user-026",
    "name": "Halloween Png 27 Photoroom",
    "category": "Spooky",
    "src": "../assets/stickers/user/user-026.webp",
    "sourceName": "halloween-png-27-Photoroom.png"
  },
  {
    "id": "user-027",
    "name": "Hand Drawn Cute White Bear Feel",
    "category": "Animals",
    "src": "../assets/stickers/user/user-027.webp",
    "sourceName": "hand-drawn-cute-white-bear-feel-happy-in-doodle-style-png.webp"
  },
  {
    "id": "user-028",
    "name": "Heart",
    "category": "Celebrations",
    "src": "../assets/stickers/user/user-028.webp",
    "sourceName": "heart.png"
  },
  {
    "id": "user-029",
    "name": "Images (15) Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-029.webp",
    "sourceName": "images (15)-Photoroom.png"
  },
  {
    "id": "user-030",
    "name": "Images (16) Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-030.webp",
    "sourceName": "images (16)-Photoroom.png"
  },
  {
    "id": "user-031",
    "name": "Images (17) Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-031.webp",
    "sourceName": "images (17)-Photoroom.png"
  },
  {
    "id": "user-032",
    "name": "Images (2) Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-032.webp",
    "sourceName": "images (2)-Photoroom.png"
  },
  {
    "id": "user-033",
    "name": "Images (26) Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-033.webp",
    "sourceName": "images (26)-Photoroom.png"
  },
  {
    "id": "user-034",
    "name": "Images (27) Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-034.webp",
    "sourceName": "images (27)-Photoroom.png"
  },
  {
    "id": "user-035",
    "name": "Images (3) Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-035.webp",
    "sourceName": "images (3)-Photoroom.png"
  },
  {
    "id": "user-036",
    "name": "Images Photoroom",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-036.webp",
    "sourceName": "images-Photoroom.png"
  },
  {
    "id": "user-037",
    "name": "Images (1)",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-037.webp",
    "sourceName": "images-removebg-preview (1).png"
  },
  {
    "id": "user-038",
    "name": "Selected art 38",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-038.webp",
    "sourceName": "images-removebg-preview.png"
  },
  {
    "id": "user-039",
    "name": "Images 10",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-039.webp",
    "sourceName": "images__10_-removebg-preview.png"
  },
  {
    "id": "user-040",
    "name": "Images 11",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-040.webp",
    "sourceName": "images__11_-removebg-preview.png"
  },
  {
    "id": "user-041",
    "name": "Images 12",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-041.webp",
    "sourceName": "images__12_-removebg-preview.png"
  },
  {
    "id": "user-042",
    "name": "Images 13",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-042.webp",
    "sourceName": "images__13_-removebg-preview.png"
  },
  {
    "id": "user-043",
    "name": "Images 14",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-043.webp",
    "sourceName": "images__14_-removebg-preview.png"
  },
  {
    "id": "user-044",
    "name": "Images 15",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-044.webp",
    "sourceName": "images__15_-removebg-preview.png"
  },
  {
    "id": "user-045",
    "name": "Images 18",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-045.webp",
    "sourceName": "images__18_-removebg-preview.png"
  },
  {
    "id": "user-046",
    "name": "Images 19",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-046.webp",
    "sourceName": "images__19_-removebg-preview.png"
  },
  {
    "id": "user-047",
    "name": "Images 1 (1)",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-047.webp",
    "sourceName": "images__1_-removebg-preview (1).png"
  },
  {
    "id": "user-048",
    "name": "Images 1",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-048.webp",
    "sourceName": "images__1_-removebg-preview.png"
  },
  {
    "id": "user-049",
    "name": "Images 20",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-049.webp",
    "sourceName": "images__20_-removebg-preview.png"
  },
  {
    "id": "user-050",
    "name": "Images 21",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-050.webp",
    "sourceName": "images__21_-removebg-preview.png"
  },
  {
    "id": "user-051",
    "name": "Images 22",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-051.webp",
    "sourceName": "images__22_-removebg-preview.png"
  },
  {
    "id": "user-052",
    "name": "Images 23",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-052.webp",
    "sourceName": "images__23_-removebg-preview.png"
  },
  {
    "id": "user-053",
    "name": "Images 24",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-053.webp",
    "sourceName": "images__24_-removebg-preview.png"
  },
  {
    "id": "user-054",
    "name": "Images 25",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-054.webp",
    "sourceName": "images__25_-removebg-preview.png"
  },
  {
    "id": "user-055",
    "name": "Images 2",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-055.webp",
    "sourceName": "images__2_-removebg-preview.png"
  },
  {
    "id": "user-056",
    "name": "Images 3",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-056.webp",
    "sourceName": "images__3_-removebg-preview.png"
  },
  {
    "id": "user-057",
    "name": "Images 4",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-057.webp",
    "sourceName": "images__4_-removebg-preview.png"
  },
  {
    "id": "user-058",
    "name": "Images 5",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-058.webp",
    "sourceName": "images__5_-removebg-preview.png"
  },
  {
    "id": "user-059",
    "name": "Images 6",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-059.webp",
    "sourceName": "images__6_-removebg-preview.png"
  },
  {
    "id": "user-060",
    "name": "Images 7",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-060.webp",
    "sourceName": "images__7_-removebg-preview.png"
  },
  {
    "id": "user-061",
    "name": "Images 8",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-061.webp",
    "sourceName": "images__8_-removebg-preview.png"
  },
  {
    "id": "user-062",
    "name": "Images 9",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-062.webp",
    "sourceName": "images__9_-removebg-preview.png"
  },
  {
    "id": "user-063",
    "name": "Lily Flower On Free Png",
    "category": "Florals",
    "src": "../assets/stickers/user/user-063.webp",
    "sourceName": "lily-flower-on-transparent-background-free-png.webp"
  },
  {
    "id": "user-064",
    "name": "Selected art 64",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-064.webp",
    "sourceName": "OIP1-removebg-preview.png"
  },
  {
    "id": "user-065",
    "name": "Selected art 65",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-065.webp",
    "sourceName": "OIP2-removebg-preview.png"
  },
  {
    "id": "user-066",
    "name": "Oip 1",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-066.webp",
    "sourceName": "OIP__1_-removebg-preview.png"
  },
  {
    "id": "user-067",
    "name": "Oip 2 (1)",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-067.webp",
    "sourceName": "OIP__2_-removebg-preview (1).png"
  },
  {
    "id": "user-068",
    "name": "Oip 2",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-068.webp",
    "sourceName": "OIP__2_-removebg-preview.png"
  },
  {
    "id": "user-069",
    "name": "Oip 4",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-069.webp",
    "sourceName": "OIP__4_-removebg-preview.png"
  },
  {
    "id": "user-070",
    "name": "Original 654Aa3D59802D7B8262Bb88342Cf0Fca Ph",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-070.webp",
    "sourceName": "original-654aa3d59802d7b8262bb88342cf0fca-Photoroom.png"
  },
  {
    "id": "user-071",
    "name": "Owl Sticker 01",
    "category": "Animals",
    "src": "../assets/stickers/user/user-071.webp",
    "sourceName": "owl-sticker-01.png"
  },
  {
    "id": "user-072",
    "name": "Pink Bow Pattern Srdoh42U2Xq6E6L3",
    "category": "Ribbons",
    "src": "../assets/stickers/user/user-072.webp",
    "sourceName": "pink-bow-pattern-srdoh42u2xq6e6l3-removebg-preview.png"
  },
  {
    "id": "user-073",
    "name": "Pink Branch Floral Decorative Plant Icon",
    "category": "Florals",
    "src": "../assets/stickers/user/user-073.webp",
    "sourceName": "pink-branch-floral-decorative-plant-icon-isolated-transparent-background_1028938-528829-Photoroom.png"
  },
  {
    "id": "user-074",
    "name": "Png Gothic Ornament Gold Frame Accessories",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-074.webp",
    "sourceName": "png-gothic-ornament-gold-frame-accessories-chandelier-decoration_53876-653809-Photoroom.png"
  },
  {
    "id": "user-075",
    "name": "Pngtree Adorable White Bunny Rabbit Kawaii",
    "category": "Animals",
    "src": "../assets/stickers/user/user-075.webp",
    "sourceName": "pngtree-adorable-white-bunny-rabbit-kawaii-pet-character-illustration-png-image_18234051.webp"
  },
  {
    "id": "user-076",
    "name": "Pngtree Blue Butterflies Watercolor Splatter",
    "category": "Florals",
    "src": "../assets/stickers/user/user-076.webp",
    "sourceName": "pngtree-blue-butterflies-watercolor-splatter-dreamy-atmosphere-soft-hues-whimsical-flight-translucent-png-image_15455503-removebg-preview.png"
  },
  {
    "id": "user-077",
    "name": "Pngtree Cute Unicorn Sticker On Cloud",
    "category": "Animals",
    "src": "../assets/stickers/user/user-077.webp",
    "sourceName": "pngtree-cute-unicorn-sticker-on-cloud-with-stars-on-the-sky-vector-png-image_6834338.png"
  },
  {
    "id": "user-078",
    "name": "Pngtree Detailed Red Wax Seal With",
    "category": "Florals",
    "src": "../assets/stickers/user/user-078.webp",
    "sourceName": "pngtree-detailed-red-wax-seal-with-rose-flower-on-transparent-background-png-image_18284698-removebg-preview.png"
  },
  {
    "id": "user-079",
    "name": "Pngtree Gothic Crescent Moon Amber Brooch",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-079.webp",
    "sourceName": "pngtree-gothic-crescent-moon-amber-brooch-pin-jewelry-png-image_20156563.webp"
  },
  {
    "id": "user-080",
    "name": "Pngtree Halloween Haunted House Illustration",
    "category": "Spooky",
    "src": "../assets/stickers/user/user-080.webp",
    "sourceName": "pngtree-halloween-haunted-house-illustration-png-image_9131019.png"
  },
  {
    "id": "user-081",
    "name": "Pngtree Happy Birthday Sticker Or Label",
    "category": "Celebrations",
    "src": "../assets/stickers/user/user-081.webp",
    "sourceName": "pngtree-happy-birthday-sticker-or-label-on-transparent-background-round-shape-design-png-image_18659818-removebg-preview.png"
  },
  {
    "id": "user-082",
    "name": "Pngtree Ladybug Character Sticker By Jonas",
    "category": "Animals",
    "src": "../assets/stickers/user/user-082.webp",
    "sourceName": "pngtree-ladybug-character-sticker-by-jonas-vector-png-image_6904945.png"
  },
  {
    "id": "user-083",
    "name": "Pngtree Pink Flower Clip Art Png",
    "category": "Florals",
    "src": "../assets/stickers/user/user-083.webp",
    "sourceName": "pngtree-pink-flower-clip-art-png-image_13081872-removebg-preview-removebg-preview.png"
  },
  {
    "id": "user-084",
    "name": "Pngtree Pink Flower Clip Art Png",
    "category": "Florals",
    "src": "../assets/stickers/user/user-084.webp",
    "sourceName": "pngtree-pink-flower-clip-art-png-image_13081872-removebg-preview.png"
  },
  {
    "id": "user-085",
    "name": "Pngtree Pink Watercolor Cute Bow Png",
    "category": "Ribbons",
    "src": "../assets/stickers/user/user-085.webp",
    "sourceName": "pngtree-pink-watercolor-cute-bow-png-image_6470829-removebg-preview.png"
  },
  {
    "id": "user-086",
    "name": "Pngtree String Lights Png Image 6571249",
    "category": "Celebrations",
    "src": "../assets/stickers/user/user-086.webp",
    "sourceName": "pngtree-string-lights-png-image_6571249-removebg-preview.png"
  },
  {
    "id": "user-087",
    "name": "Purple Flower Corner For Greeting Card",
    "category": "Florals",
    "src": "../assets/stickers/user/user-087.webp",
    "sourceName": "purple-flower-corner-for-greeting-card-wedding-invitation-transparent-background-free-png.webp"
  },
  {
    "id": "user-088",
    "name": "Realistic Style Broken Glass Shatter Effect",
    "category": "Decorative",
    "src": "../assets/stickers/user/user-088.webp",
    "sourceName": "realistic-style-broken-glass-shatter-effect-isolated-on-transparent-background-free-png.webp"
  },
  {
    "id": "user-089",
    "name": "Reindeer Free Sticker 03",
    "category": "Animals",
    "src": "../assets/stickers/user/user-089.webp",
    "sourceName": "reindeer-free-sticker-03.png"
  },
  {
    "id": "user-090",
    "name": "Soaring Purple Butterflies Creating A Gracef",
    "category": "Florals",
    "src": "../assets/stickers/user/user-090.webp",
    "sourceName": "soaring-purple-butterflies-creating-a-graceful-display-against-a-transparent-background-soaring-purple-butterflies-isolated-on-free-png.webp"
  },
  {
    "id": "user-091",
    "name": "Spider Web Corner Isolated On Png",
    "category": "Spooky",
    "src": "../assets/stickers/user/user-091.webp",
    "sourceName": "spider-web-corner-isolated-on-transparent-background-png.webp"
  },
  {
    "id": "user-092",
    "name": "Spider Web Isolated On Png",
    "category": "Spooky",
    "src": "../assets/stickers/user/user-092.webp",
    "sourceName": "spider-web-isolated-on-transparent-background-png-removebg-preview.png"
  },
  {
    "id": "user-093",
    "name": "Spider Web Isolated Vector Illustration 6158",
    "category": "Spooky",
    "src": "../assets/stickers/user/user-093.webp",
    "sourceName": "spider-web-isolated-transparent-background-vector-illustration_615826-70.avif"
  },
  {
    "id": "user-094",
    "name": "Transparent Spider Web 1",
    "category": "Spooky",
    "src": "../assets/stickers/user/user-094.webp",
    "sourceName": "transparent-spider-web-1-removebg-preview.png"
  },
  {
    "id": "user-095",
    "name": "Turtle",
    "category": "Animals",
    "src": "../assets/stickers/user/user-095.webp",
    "sourceName": "turtle.png"
  },
  {
    "id": "user-096",
    "name": "White Spider Web Png 9",
    "category": "Spooky",
    "src": "../assets/stickers/user/user-096.webp",
    "sourceName": "white-spider-web-png-9.png"
  },
  {
    "id": "user-097",
    "name": "Wild Flower Watercolor Style Png",
    "category": "Florals",
    "src": "../assets/stickers/user/user-097.webp",
    "sourceName": "wild-flower-watercolor-style-png.webp"
  }
];
  items.push(...userItems);
  const byId = new Map(items.map(item => [item.id, Object.freeze(item)]));
  function resolve(id) { const item = byId.get(String(id || "")); return item ? { ...item } : null; }
  function all(category, source) {
    return items.filter(item => {
      const matchesCategory = !category || item.category === category;
      const isUpload = item.id.startsWith("user-");
      const matchesSource = !source || source === "all" ||
        (source === "uploads" && isUpload) || (source === "originals" && !isUpload);
      return matchesCategory && matchesSource;
    }).map(item => ({ ...item }));
  }
  global.WhisperPostStickers = Object.freeze({ resolve, all });
})(window);
