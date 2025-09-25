const constituencies = [
  {
    "number": 1,
    "name_en": "Gummidipoondi",
    "district_en": "Thiruvallur",
    "reserved": "General"
  },
  {
    "number": 2,
    "name_en": "Ponneri",
    "district_en": "Thiruvallur",
    "reserved": "SC"
  },
  {
    "number": 3,
    "name_en": "Tiruttani",
    "district_en": "Thiruvallur",
    "reserved": "General"
  },
  {
    "number": 4,
    "name_en": "Thiruvallur",
    "district_en": "Thiruvallur",
    "reserved": "General"
  },
  {
    "number": 5,
    "name_en": "Poonamallee",
    "district_en": "Thiruvallur",
    "reserved": "SC"
  },
  {
    "number": 6,
    "name_en": "Avadi",
    "district_en": "Thiruvallur",
    "reserved": "General"
  },
  {
    "number": 7,
    "name_en": "Maduravoyal",
    "district_en": "Thiruvallur",
    "reserved": "General"
  },
  {
    "number": 8,
    "name_en": "Ambattur",
    "district_en": "Thiruvallur",
    "reserved": "General"
  },
  {
    "number": 9,
    "name_en": "Madavaram",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 10,
    "name_en": "Thiruvottiyur",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 11,
    "name_en": "Dr. Radhakrishnan Nagar",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 12,
    "name_en": "Perambur",
    "district_en": "Chennai",
    "reserved": "SC"
  },
  {
    "number": 13,
    "name_en": "Kolathur",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 14,
    "name_en": "Villivakkam",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 15,
    "name_en": "Thiru-Vi-Ka Nagar",
    "district_en": "Chennai",
    "reserved": "SC"
  },
  {
    "number": 16,
    "name_en": "Egmore",
    "district_en": "Chennai",
    "reserved": "SC"
  },
  {
    "number": 17,
    "name_en": "Royapuram",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 18,
    "name_en": "Harbour",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 19,
    "name_en": "Chepauk-Thiruvallikeni",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 20,
    "name_en": "Thousand Lights",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 21,
    "name_en": "Anna Nagar",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 22,
    "name_en": "Virugampakkam",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 23,
    "name_en": "Saidapet",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 24,
    "name_en": "Thiyagarayanagar",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 25,
    "name_en": "Mylapore",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 26,
    "name_en": "Velachery",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 27,
    "name_en": "Sholinganallur",
    "district_en": "Chennai",
    "reserved": "General"
  },
  {
    "number": 28,
    "name_en": "Alandur",
    "district_en": "Chengalpattu",
    "reserved": "General"
  },
  {
    "number": 29,
    "name_en": "Tambaram",
    "district_en": "Chengalpattu",
    "reserved": "General"
  },
  {
    "number": 30,
    "name_en": "Pallavaram",
    "district_en": "Chengalpattu",
    "reserved": "General"
  },
  {
    "number": 31,
    "name_en": "Chengalpattu",
    "district_en": "Chengalpattu",
    "reserved": "General"
  },
  {
    "number": 32,
    "name_en": "Thiruporur",
    "district_en": "Chengalpattu",
    "reserved": "General"
  },
  {
    "number": 33,
    "name_en": "Cheyyur",
    "district_en": "Chengalpattu",
    "reserved": "SC"
  },
  {
    "number": 34,
    "name_en": "Maduranthakam",
    "district_en": "Chengalpattu",
    "reserved": "SC"
  },
  {
    "number": 35,
    "name_en": "Uthiramerur",
    "district_en": "Kanchipuram",
    "reserved": "General"
  },
  {
    "number": 36,
    "name_en": "Kancheepuram",
    "district_en": "Kanchipuram",
    "reserved": "General"
  },
  {
    "number": 37,
    "name_en": "Sriperumbudur",
    "district_en": "Kanchipuram",
    "reserved": "General"
  },
  {
    "number": 38,
    "name_en": "Arakkonam",
    "district_en": "Ranipet",
    "reserved": "SC"
  },
  {
    "number": 39,
    "name_en": "Sholingur",
    "district_en": "Ranipet",
    "reserved": "General"
  },
  {
    "number": 40,
    "name_en": "Katpadi",
    "district_en": "Vellore",
    "reserved": "General"
  },
  {
    "number": 41,
    "name_en": "Ranipet",
    "district_en": "Ranipet",
    "reserved": "General"
  },
  {
    "number": 42,
    "name_en": "Arcot",
    "district_en": "Ranipet",
    "reserved": "General"
  },
  {
    "number": 43,
    "name_en": "Vellore",
    "district_en": "Vellore",
    "reserved": "General"
  },
  {
    "number": 44,
    "name_en": "Anaikattu",
    "district_en": "Vellore",
    "reserved": "General"
  },
  {
    "number": 45,
    "name_en": "Kilvaithinankuppam",
    "district_en": "Vellore",
    "reserved": "SC"
  },
  {
    "number": 46,
    "name_en": "Gudiyatham",
    "district_en": "Vellore",
    "reserved": "SC"
  },
  {
    "number": 47,
    "name_en": "Ambur",
    "district_en": "Tirupathur",
    "reserved": "General"
  },
  {
    "number": 48,
    "name_en": "Vaniyambadi",
    "district_en": "Tirupathur",
    "reserved": "General"
  },
  {
    "number": 49,
    "name_en": "Jolarpet",
    "district_en": "Tirupathur",
    "reserved": "General"
  },
  {
    "number": 50,
    "name_en": "Tirupattur",
    "district_en": "Tirupathur",
    "reserved": "General"
  }
];

export default constituencies;