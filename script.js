// ===== CONSTANTS =====
const FREE_DELIVERY_MIN = 20000;
// ===== END CONSTANTS =====

const IMGS = {"1": "https://drive.google.com/thumbnail?id=1lTNQHsQmFHG9RPuxtNKx_rdJcYZWtCCZ&sz=w400", "3": "https://drive.google.com/thumbnail?id=1ENFb5Ai4OMALvsFpJ_6ZXRAhzz2ULG5X&sz=w400", "6": "https://drive.google.com/thumbnail?id=1ph9PvatlqgkOM6MoP0qhKQClfb9-itzd&sz=w400", "9": "https://drive.google.com/thumbnail?id=1SdTy-RCkz4MWCd56A0-HipMUEXWi44px&sz=w400", "11": "https://drive.google.com/thumbnail?id=1u_JLFnJgb6CGblreueseiMwjCe-y5n2j&sz=w400", "12": "https://drive.google.com/thumbnail?id=1usZ0kl4n_bYzWZzxKMUYPyFm_E3olq_U&sz=w400", "13": "https://drive.google.com/thumbnail?id=1HDIXtFve862SzorEFiO9e4G518RjLRRm&sz=w400", "14": "https://drive.google.com/thumbnail?id=1za_UJnhR_8Wnm53qVVaVwsdM7HbptUNr&sz=w400", "15": "https://drive.google.com/thumbnail?id=1sAV8jsmGE2cmCGXB1BVwxiglATZ86gF6&sz=w400", "20": "https://drive.google.com/thumbnail?id=1mt74IkG1iLu1KgzFwHI5ZvEtQ3272caO&sz=w400", "21": "https://drive.google.com/thumbnail?id=10zFhtpqx6kSj818up9ZBYrS6G-cM-OX0&sz=w400", "22": "https://drive.google.com/thumbnail?id=1hArWwzFQ5jc8AEHUsA_HD-7GzMi3I4rL&sz=w400", "23": "https://drive.google.com/thumbnail?id=1pCCd86Tk4Se4cqhYSUHtYJL-WrCip48c&sz=w400", "24": "https://drive.google.com/thumbnail?id=14hVHKDvMBUYjhs4I5t2glV3AJejlD0Xi&sz=w400", "25": "https://drive.google.com/thumbnail?id=12_QvmrdD7j5S8iA4XRdw7cONyZGWh8dX&sz=w400", "26": "https://drive.google.com/thumbnail?id=1u49jj-pS3gWB781nwD15jXU6neyPPFa-&sz=w400", "27": "https://drive.google.com/thumbnail?id=1nlKkiQtgiVQW6WAgfEj_FV8eMWt1KO9M&sz=w400", "30": "https://drive.google.com/thumbnail?id=1Uk0PHvg8JuQU_Hbw-66HmWwkfYo_hGkd&sz=w400", "31": "https://drive.google.com/thumbnail?id=10DE2aCkfLqwNSFghtaGGk_KE48w2VzB1&sz=w400", "32": "https://drive.google.com/thumbnail?id=16cOkqtWJ6FQysfw35LvuFyFj_uPaNS7A&sz=w400", "33": "https://drive.google.com/thumbnail?id=1YoAsBM4oT9Oly9yCAYZAqJmQPx1_8kDx&sz=w400", "34": "https://drive.google.com/thumbnail?id=19avgbzc3AclnKZNr3gOvLR3q-PJyPOVz&sz=w400", "35": "https://drive.google.com/thumbnail?id=13EqL485H5O-2yQKN_RX_Fs-ExEBGJrw3&sz=w400", "36": "https://drive.google.com/thumbnail?id=1AibH0Sve-eyJRCX7Tx8syQuwkSCk2S26&sz=w400", "37": "https://drive.google.com/thumbnail?id=1u8r27miQvPIkUPaX3zN3vIySL6GcLAon&sz=w400", "38": "https://drive.google.com/thumbnail?id=1kUQNESu4RafBSrDJvZitMTPpBJYCS-r-&sz=w400", "39": "https://drive.google.com/thumbnail?id=17RdVo2sxf7V4J4IkSMArAdTzPPDsBj49&sz=w400", "40": "https://drive.google.com/thumbnail?id=1Zlx8caWezjBRYGDqugT4c5SfWipBe9LC&sz=w400", "41": "https://drive.google.com/thumbnail?id=10aEhpwNQWcfYI40J8Lhmi8mEPEDc1NaW&sz=w400", "50": "https://drive.google.com/thumbnail?id=1XUmkzirCkacTNAHFRXFjb4qtGl3azKVe&sz=w400", "51": "https://drive.google.com/thumbnail?id=1A9Z0YC6zsIENa_FvNG9QJ6WR4ElwpXWt&sz=w400", "52": "https://drive.google.com/thumbnail?id=1A9Z0YC6zsIENa_FvNG9QJ6WR4ElwpXWt&sz=w400", "53": "https://drive.google.com/thumbnail?id=1O2zdyWOT0FQpQixO6TvCuIYQ0U31IgJQ&sz=w400", "54": "https://drive.google.com/thumbnail?id=1LIKC_UaBsEBy91nRLocqIJn5Z5y0KhdC&sz=w400", "55": "https://drive.google.com/thumbnail?id=1LIKC_UaBsEBy91nRLocqIJn5Z5y0KhdC&sz=w400", "60": "https://drive.google.com/thumbnail?id=10zWVOrSuUYyu8C6eb2XYKWopgiy-ERF-&sz=w400", "61": "https://drive.google.com/thumbnail?id=1SIYIjgLaSccpAhOn4AYo7-482r3uGSUB&sz=w400", "62": "https://drive.google.com/thumbnail?id=176riS-qeFUb8lNEkAa6RURsdQ2dZhHtJ&sz=w400", "63": "https://drive.google.com/thumbnail?id=1SIYIjgLaSccpAhOn4AYo7-482r3uGSUB&sz=w400", "64": "https://drive.google.com/thumbnail?id=10zWVOrSuUYyu8C6eb2XYKWopgiy-ERF-&sz=w400", "65": "https://drive.google.com/thumbnail?id=1ifxzyubmAN8o18uGiadKRo7Ll50woYuO&sz=w400", "66": "https://drive.google.com/thumbnail?id=176riS-qeFUb8lNEkAa6RURsdQ2dZhHtJ&sz=w400", "70": "https://drive.google.com/thumbnail?id=1tqMvkwWe_pw5HroNzg0JNPyzjqmRSr1U&sz=w400", "71": "https://drive.google.com/thumbnail?id=12_9b7IhaLdx6YctaWhlY_GdGboyvD7-6&sz=w400", "72": "https://drive.google.com/thumbnail?id=13irH0EJAO5RqhtiHjJLF4-b3XKi6k8rD&sz=w400", "73": "https://drive.google.com/thumbnail?id=1tqMvkwWe_pw5HroNzg0JNPyzjqmRSr1U&sz=w400", "74": "https://drive.google.com/thumbnail?id=1tqMvkwWe_pw5HroNzg0JNPyzjqmRSr1U&sz=w400", "75": "https://drive.google.com/thumbnail?id=1O35SIWNRHg5H1C8Ut8MRxQRFS8hDdZv0&sz=w400", "76": "https://drive.google.com/thumbnail?id=1j0QZFpOyYcGsabbiq2i4WSGiHqiAo3qn&sz=w400", "77": "https://drive.google.com/thumbnail?id=1FqQZXZu3Q27zCmf81UjiWrn_WyiNi3mj&sz=w400", "78": "https://drive.google.com/thumbnail?id=1O35SIWNRHg5H1C8Ut8MRxQRFS8hDdZv0&sz=w400", "79": "https://drive.google.com/thumbnail?id=1Yb4aRLhWLYRNoVhqXlnGeJ1iNDjQ4Hjp&sz=w400", "80": "https://drive.google.com/thumbnail?id=1Yb4aRLhWLYRNoVhqXlnGeJ1iNDjQ4Hjp&sz=w400", "81": "https://drive.google.com/thumbnail?id=1Yb4aRLhWLYRNoVhqXlnGeJ1iNDjQ4Hjp&sz=w400", "82": "https://drive.google.com/thumbnail?id=1wUXGwSCsj4m7Kiulxfp3PcuMHGPrZKTz&sz=w400", "90": "https://drive.google.com/thumbnail?id=16LlLTgpZsAq0DqPMyDhgUC5q25hzVPy3&sz=w400", "91": "https://drive.google.com/thumbnail?id=1MX4dEmB6gED2gd5ffmCmaVreCuiIR7up&sz=w400", "92": "https://drive.google.com/thumbnail?id=1G-Q8AXraQGcHhVy9xh0Edrbk9G2jCfwy&sz=w400", "93": "https://drive.google.com/thumbnail?id=1NGZg_ZFcNXBf1w0Ts44bhZW3kRFKArFQ&sz=w400", "94": "https://drive.google.com/thumbnail?id=1Rkd5QiFnhd6DA2ay5e8q1AfrBWSHIUks&sz=w400", "95": "https://drive.google.com/thumbnail?id=1Ns7mEmlRmqFAItT0bXuD2oX9x2xhBx8L&sz=w400", "96": "https://drive.google.com/thumbnail?id=1ECTv3JyLM3Sf-AZNrPPEYeEvmnDoUg5o&sz=w400", "97": "https://drive.google.com/thumbnail?id=1m7BHWJR8EkLN-HVqPg14JzJXicuP6qhM&sz=w400", "98": "https://drive.google.com/thumbnail?id=16LlLTgpZsAq0DqPMyDhgUC5q25hzVPy3&sz=w400", "99": "https://drive.google.com/thumbnail?id=1OcIcud0tCI2Bo3FaW5h7KC2stc6PKS7e&sz=w400", "100": "https://drive.google.com/thumbnail?id=18LQB37k3ou1EZwCar4YGD52Fs2WlKXbk&sz=w400", "101": "https://drive.google.com/thumbnail?id=1hGtln_75kEJuPEX4usCWkHE91ugMHbhr&sz=w400", "102": "https://drive.google.com/thumbnail?id=1zPR9JcxtYLdEzOLw-7D41xbzajL_YPBt&sz=w400", "103": "https://drive.google.com/thumbnail?id=1GwRk5jzxEVlZC5fXRayhbmaH-o-pdYBm&sz=w400", "104": "https://drive.google.com/thumbnail?id=1YY5JEpCl5SaiLR2gMcKQsXRmVBRlsdyV&sz=w400", "110": "https://drive.google.com/thumbnail?id=1TxQ-24hO5W99WELibbxTWwSjq5Bw094Z&sz=w400", "111": "https://drive.google.com/thumbnail?id=1jU8mb0h0GZmjBeG4roVw8bMhTPPg0AAH&sz=w400", "112": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "113": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "114": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "115": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "116": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "117": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "118": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "119": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "120": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "121": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "122": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "123": "https://drive.google.com/thumbnail?id=1D1Edo1VGkAvfCNl4ZMvW5LpEKRlFyvQE&sz=w400", "130": "https://drive.google.com/thumbnail?id=1GXIRxsStm6IgKxcKXk0U1nE3v8I36EAF&sz=w400", "131": "https://drive.google.com/thumbnail?id=1Xlb7sOQorQcGbEXaRM98LoPN7uHiOeQM&sz=w400", "132": "https://drive.google.com/thumbnail?id=1YDk--j6I9WzDpBHo-AhACjmPSIkxJhA0&sz=w400", "133": "https://drive.google.com/thumbnail?id=1GXIRxsStm6IgKxcKXk0U1nE3v8I36EAF&sz=w400", "134": "https://drive.google.com/thumbnail?id=1SBIhFqqw542FuZUyyIzOqieCIIWgKvov&sz=w400", "135": "https://drive.google.com/thumbnail?id=1YDk--j6I9WzDpBHo-AhACjmPSIkxJhA0&sz=w400", "136": "https://drive.google.com/thumbnail?id=1obvH-sZONRuIAipJtNJDHTY7wy9MKqti&sz=w400", "137": "https://drive.google.com/thumbnail?id=1wEGeop_R3uVE1GFvt5-o0JZgngp05nm4&sz=w400", "138": "https://drive.google.com/thumbnail?id=1pZQ2J1zZHmxEZl0Cwi2-HPfXAuyxLG45&sz=w400", "139": "https://drive.google.com/thumbnail?id=1RTKiyNrs9AtH21s2N4EE0YgC-T94KigV&sz=w400", "140": "https://drive.google.com/thumbnail?id=1RTKiyNrs9AtH21s2N4EE0YgC-T94KigV&sz=w400", "141": "https://drive.google.com/thumbnail?id=15zh_B8tgnNCeRy10TmZEqSFkevDdNxA2&sz=w400", "150": "https://drive.google.com/thumbnail?id=1aBWyjbDN27DewmRhR1c2sJHIIaPi2_9H&sz=w400", "151": "https://drive.google.com/thumbnail?id=1EzarA45r0Lx6Mglztjzns6Sx1CqlzlOr&sz=w400", "152": "https://drive.google.com/thumbnail?id=1X8DE6tgKe5WvnK-yee9IH6Quy4g_ZEHf&sz=w400", "153": "https://drive.google.com/thumbnail?id=1aZPLDqrBRgiZlBmKVCj_kmBiRfhpHfW2&sz=w400", "154": "https://drive.google.com/thumbnail?id=1wkNW5WkQv6cKmVER3eCNiR-wwti2xYfo&sz=w400", "160": "https://drive.google.com/thumbnail?id=1JSLApT6RLCJ6rkUzeMxgB3cHgaQkkONi&sz=w400", "161": "https://drive.google.com/thumbnail?id=1ZHlU-3EMMYnSwQffUbBYghy951w4zAff&sz=w400", "162": "https://drive.google.com/thumbnail?id=1naoOOAfwFNsHiwDyqrfCP4ZkfK4rwcxv&sz=w400", "163": "https://drive.google.com/thumbnail?id=1kOKbkQAbVR6Cr6xgvHu43AlMXAlxnjXd&sz=w400", "164": "https://drive.google.com/thumbnail?id=1N2BSZl-Z6sssEVCi-HOC8qGjX-Jyv9FE&sz=w400", "165": "https://drive.google.com/thumbnail?id=1M41Ns8Ya_C4e73AH3VzlBpq-cFyoIonj&sz=w400", "166": "https://drive.google.com/thumbnail?id=1bI5KX54-b8ofbYy3VrsgRHHaUPlX_VfP&sz=w400", "167": "https://drive.google.com/thumbnail?id=1naoOOAfwFNsHiwDyqrfCP4ZkfK4rwcxv&sz=w400", "168": "https://drive.google.com/thumbnail?id=1naoOOAfwFNsHiwDyqrfCP4ZkfK4rwcxv&sz=w400", "169": "https://drive.google.com/thumbnail?id=1ZHlU-3EMMYnSwQffUbBYghy951w4zAff&sz=w400", "170": "https://drive.google.com/thumbnail?id=1JSLApT6RLCJ6rkUzeMxgB3cHgaQkkONi&sz=w400", "180": "https://drive.google.com/thumbnail?id=1DwSKhvYCFJW65yfvet0dqqJEcrGAgHHm&sz=w400", "181": "https://drive.google.com/thumbnail?id=1DwSKhvYCFJW65yfvet0dqqJEcrGAgHHm&sz=w400", "182": "https://drive.google.com/thumbnail?id=1Sd5uVXFRYNe0ouzjTmKZKoFJiyUw3B6m&sz=w400", "183": "https://drive.google.com/thumbnail?id=1DwSKhvYCFJW65yfvet0dqqJEcrGAgHHm&sz=w400", "184": "https://drive.google.com/thumbnail?id=1fSEEnCwP2WwUhgJD4fyoRSFWJX1SpAZW&sz=w400", "185": "https://drive.google.com/thumbnail?id=1ai4w-wrr5n93BnGV30N_C5ZzYc2xzAoo&sz=w400",

  // === BAR ITEMS ===
  620: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  621: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  622: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  623: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  624: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  625: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  626: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  627: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  628: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  629: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  630: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  631: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  632: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  633: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  634: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  635: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  636: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  637: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  638: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  639: "https://images.unsplash.com/photo-1566740933430-b5e70b06d2d2?w=400&auto=format&q=75",
  640: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  641: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  642: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  643: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  644: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  645: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  646: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  647: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  648: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  649: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  650: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  651: "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?w=400&auto=format&q=75",
  660: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  661: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  662: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  663: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  664: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  665: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  666: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  667: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  668: "https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&auto=format&q=75",
  700: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  701: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  702: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  703: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  704: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  705: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  706: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  707: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  708: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  709: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  710: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  711: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  712: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  713: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  714: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  715: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  716: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  717: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  718: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  719: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  720: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  721: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  722: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  723: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  724: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  725: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  726: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  727: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  728: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  729: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  730: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  731: "https://images.unsplash.com/photo-1609330578888-d7d34c3f8718?w=400&auto=format&q=75",
  740: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  741: "https://images.unsplash.com/photo-1698680568682-3f3e5dbb6019?w=400&auto=format&q=75",
  742: "https://images.unsplash.com/photo-1698680568682-3f3e5dbb6019?w=400&auto=format&q=75",
  743: "https://images.unsplash.com/photo-1698680568682-3f3e5dbb6019?w=400&auto=format&q=75",
  744: "https://images.unsplash.com/photo-1698680568682-3f3e5dbb6019?w=400&auto=format&q=75",
  745: "https://images.unsplash.com/photo-1698680568682-3f3e5dbb6019?w=400&auto=format&q=75",
  746: "https://images.unsplash.com/photo-1698680568682-3f3e5dbb6019?w=400&auto=format&q=75",
  747: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  748: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  749: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  750: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  751: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  752: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  753: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  754: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  755: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  756: "https://images.unsplash.com/photo-1585975754502-6e2e6ad94e02?w=400&auto=format&q=75",
  757: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&auto=format&q=75",
  758: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&auto=format&q=75",
  759: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&auto=format&q=75",
  760: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&auto=format&q=75",
  761: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&auto=format&q=75",
  762: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&auto=format&q=75",
  763: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=400&auto=format&q=75",
  764: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=400&auto=format&q=75",
  765: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=400&auto=format&q=75",
  766: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=400&auto=format&q=75",
  767: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=400&auto=format&q=75",
  768: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=400&auto=format&q=75",
  769: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=400&auto=format&q=75",
  770: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?w=400&auto=format&q=75",
  780: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  781: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  782: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  783: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  784: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  785: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  786: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  787: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  788: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  789: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  790: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  791: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  792: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  793: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  794: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  795: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  796: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  797: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  798: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  799: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  800: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  801: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  802: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  803: "https://images.unsplash.com/photo-1470158499416-75be9aa0c4db?w=400&auto=format&q=75",
  810: "https://images.unsplash.com/photo-1571950006230-f2b26dced5dc?w=400&auto=format&q=75",
  811: "https://images.unsplash.com/photo-1571950006230-f2b26dced5dc?w=400&auto=format&q=75",
  812: "https://images.unsplash.com/photo-1571950006230-f2b26dced5dc?w=400&auto=format&q=75",
  813: "https://images.unsplash.com/photo-1571950006230-f2b26dced5dc?w=400&auto=format&q=75",
  814: "https://images.unsplash.com/photo-1571950006230-f2b26dced5dc?w=400&auto=format&q=75",
  815: "https://images.unsplash.com/photo-1571950006230-f2b26dced5dc?w=400&auto=format&q=75",
  820: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  821: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  822: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  823: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  824: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&auto=format&q=75",
  825: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&auto=format&q=75",
  826: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&auto=format&q=75",
  827: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  828: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  829: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  830: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  831: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&auto=format&q=75",
  832: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&auto=format&q=75",
  833: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  834: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  835: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?w=400&auto=format&q=75",
  836: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&auto=format&q=75",
  837: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=400&auto=format&q=75",
  838: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&auto=format&q=75",
  839: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&auto=format&q=75",
  840: "https://images.unsplash.com/photo-1544145945-f90425340c7e?w=400&auto=format&q=75",
  841: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  842: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  843: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  844: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  845: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  846: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  847: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  848: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  849: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  850: "https://images.unsplash.com/photo-1523677011781-c91d1bbe2f9e?w=400&auto=format&q=75",
  860: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  861: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  862: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  863: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  864: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  865: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  866: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  867: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  868: "https://images.unsplash.com/photo-1547595628-c61a29f496f0?w=400&auto=format&q=75",
  870: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&auto=format&q=75",
  871: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&auto=format&q=75",
  872: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&auto=format&q=75",
  873: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&auto=format&q=75",
  874: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&auto=format&q=75",
  875: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&auto=format&q=75",
  876: "https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&auto=format&q=75",
  880: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  881: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  882: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  883: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  884: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  885: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  886: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  887: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  888: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  889: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  890: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  891: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  892: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  893: "https://images.unsplash.com/photo-1474722883778-792e7990302f?w=400&auto=format&q=75",
  900: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&q=75",
  901: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&q=75",
  902: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&q=75",
  903: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&q=75",
  910: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&q=75",
  911: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&q=75",
  912: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&q=75",
  913: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&q=75",
  914: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&q=75",
  915: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&q=75",
  916: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&q=75",
  917: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=400&auto=format&q=75",
  950: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&auto=format&q=75",
  951: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&auto=format&q=75",
  952: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&auto=format&q=75",
  953: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&auto=format&q=75",
  954: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&auto=format&q=75",
  955: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&auto=format&q=75",
  956: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&auto=format&q=75",
  957: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?w=400&auto=format&q=75",
};

const ASTANA_ALKO_IMGS = {
  // Пиво
  623: "https://static.wixstatic.com/media/a4c9ad_5dbb0aed994d429581bfb9876efb2d56~mv2.jpg/v1/fit/w_225,h_225,q_90/file.jpg",
  624: "https://static.wixstatic.com/media/a4c9ad_5dbb0aed994d429581bfb9876efb2d56~mv2.jpg/v1/fit/w_225,h_225,q_90/file.jpg",
  629: "https://static.wixstatic.com/media/a4c9ad_cb226b4778f84fe1a1b3bf6ed6b3d8a1~mv2.jpg/v1/fit/w_600,h_600,q_90/file.jpg",
  630: "https://static.wixstatic.com/media/a4c9ad_cb226b4778f84fe1a1b3bf6ed6b3d8a1~mv2.jpg/v1/fit/w_600,h_600,q_90/file.jpg",
  631: "https://static.wixstatic.com/media/a4c9ad_a89ddc37a0b94b149fdea8356cfe2eda~mv2.jpg/v1/fit/w_600,h_600,q_90/file.jpg",
  632: "https://static.wixstatic.com/media/a4c9ad_a89ddc37a0b94b149fdea8356cfe2eda~mv2.jpg/v1/fit/w_600,h_600,q_90/file.jpg",
  641: "https://static.wixstatic.com/media/a4c9ad_5dbb0aed994d429581bfb9876efb2d56~mv2.jpg/v1/fit/w_225,h_225,q_90/file.jpg",
  647: "https://static.wixstatic.com/media/a4c9ad_cb226b4778f84fe1a1b3bf6ed6b3d8a1~mv2.jpg/v1/fit/w_600,h_600,q_90/file.jpg",
  648: "https://static.wixstatic.com/media/a4c9ad_a89ddc37a0b94b149fdea8356cfe2eda~mv2.jpg/v1/fit/w_600,h_600,q_90/file.jpg",
  660: "https://static.wixstatic.com/media/a4c9ad_8c3339cfa40246faa6227a1a6b3a549c~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  661: "https://static.wixstatic.com/media/a4c9ad_638009ab4e864869a1d91d1fc678ebba~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  662: "https://static.wixstatic.com/media/a4c9ad_abf9d14aee434f5ea484ee46f46c8891~mv2.png/v1/fit/w_300,h_300,q_90/file.png",

  // Виски
  703: "https://static.wixstatic.com/media/a4c9ad_17439cac8f0a44b3afba8a1436a219c8~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  704: "https://static.wixstatic.com/media/a4c9ad_afff9dfe33cb4ecfb6260ee2fb08397a~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  705: "https://static.wixstatic.com/media/a4c9ad_a2fa0be4c57d4049bf90607af245357b~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  706: "https://static.wixstatic.com/media/a4c9ad_f79b6d67785f46e8b8a4c0712ef1381d~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  709: "https://static.wixstatic.com/media/a4c9ad_643cbf146dc54c1ebc9c1001e9687ee9~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  710: "https://static.wixstatic.com/media/a4c9ad_0d6871a4a7924ca59451f11c948244ba~mv2.jpg/v1/fit/w_400,h_400,q_90/file.jpg",
  711: "https://static.wixstatic.com/media/a4c9ad_67adcd1345df415ca62e6a3ff0f1c013~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  712: "https://static.wixstatic.com/media/a4c9ad_67adcd1345df415ca62e6a3ff0f1c013~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  713: "https://static.wixstatic.com/media/a4c9ad_67adcd1345df415ca62e6a3ff0f1c013~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  714: "https://static.wixstatic.com/media/a4c9ad_d5c47d547da84632b6e0a21cbfe507f0~mv2.jpg/v1/fit/w_300,h_300,q_90/file.jpg",
  715: "https://static.wixstatic.com/media/a4c9ad_9e25c35f0bb94ef5b8c6dd2ff65c9bae~mv2.jpg/v1/fit/w_210,h_210,q_90/file.jpg",
  716: "https://static.wixstatic.com/media/a4c9ad_67adcd1345df415ca62e6a3ff0f1c013~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  717: "https://static.wixstatic.com/media/a4c9ad_67adcd1345df415ca62e6a3ff0f1c013~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  721: "https://static.wixstatic.com/media/a4c9ad_9546c7d0dc1642839cb3d79a5edcd480~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  722: "https://static.wixstatic.com/media/a4c9ad_9546c7d0dc1642839cb3d79a5edcd480~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  723: "https://static.wixstatic.com/media/a4c9ad_05281e0bc117495cb1780989b72cc89d~mv2.jpg/v1/fit/w_300,h_300,q_90/file.jpg",
  724: "https://static.wixstatic.com/media/a4c9ad_dfbb0dd075204dacbad578e6f8ce4fdc~mv2.jpg/v1/fit/w_500,h_482,q_90/file.jpg",
  725: "https://static.wixstatic.com/media/a4c9ad_604bae5e0e0c4edca47013593f41c04b~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  726: "https://static.wixstatic.com/media/a4c9ad_a279069000624be4982042671e9e0593~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  728: "https://static.wixstatic.com/media/a4c9ad_1403be3adc6e4b609e7b5ce5d6c07c2c~mv2.webp/v1/fit/w_400,h_400,q_90/file.webp",
  729: "https://static.wixstatic.com/media/a4c9ad_1403be3adc6e4b609e7b5ce5d6c07c2c~mv2.webp/v1/fit/w_400,h_400,q_90/file.webp",

  // Крепкие напитки
  741: "https://static.wixstatic.com/media/a4c9ad_fcffd218f65f4bd1a3d841601fd6d763~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  742: "https://static.wixstatic.com/media/a4c9ad_15f420bf86da4f4e847b0ae5c71eb381~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  745: "https://static.wixstatic.com/media/a4c9ad_eb59c85225b645aa8d23f63e694f252a~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  746: "https://static.wixstatic.com/media/a4c9ad_5d6f8aeae48a4a3795d877fbb9d80976~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  754: "https://static.wixstatic.com/media/a4c9ad_2851330b10614627b026a71b8a1306a2~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  755: "https://static.wixstatic.com/media/a4c9ad_143ad6e30f1843888bcd274652d56ead~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  756: "https://static.wixstatic.com/media/a4c9ad_4d1c071203c54e2e944a4c9b9db0f389~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  758: "https://static.wixstatic.com/media/a4c9ad_7c70eebacb7d4650b4cdc4e8f0f79163~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  759: "https://static.wixstatic.com/media/a4c9ad_4e24e9ea1fa04c139028a674b4b6dbff~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  760: "https://static.wixstatic.com/media/a4c9ad_9b18760c49a94b8b9e61c58813a30c62~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  761: "https://static.wixstatic.com/media/a4c9ad_6e82ff5c3cfb43799637e0155a43ffbd~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  762: "https://static.wixstatic.com/media/a4c9ad_ae4fdcd221cd4b7fbc5b021e074dfefe~mv2.jpg/v1/fit/w_467,h_467,q_90/file.jpg",
  763: "https://static.wixstatic.com/media/a4c9ad_6f99a88500684eaba3550e3e01c397b9~mv2.jpg/v1/fit/w_300,h_300,q_90/file.jpg",
  764: "https://static.wixstatic.com/media/a4c9ad_f37fb84a557f40e6b348bc433a7deef4~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  765: "https://static.wixstatic.com/media/a4c9ad_8520a27ffc41425dad524d09cf1d6377~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  767: "https://static.wixstatic.com/media/a4c9ad_1d26968747e4432c9bf3e9001cc0e7df~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",

  // Водка и ликеры
  780: "https://static.wixstatic.com/media/a4c9ad_c1b86b566cc24f8e8e18c5848d8ba3b6~mv2.jpg/v1/fit/w_500,h_500,q_90/file.jpg",
  781: "https://static.wixstatic.com/media/a4c9ad_09b0668468f94192ac2f3d56ba804cb0~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  782: "https://static.wixstatic.com/media/a4c9ad_3499f70e4d894e5d88ca9809905fba32~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  783: "https://static.wixstatic.com/media/a4c9ad_b059f9f1a3e44b33a38df74e36de5805~mv2.jpg/v1/fit/w_500,h_500,q_90/file.jpg",
  784: "https://static.wixstatic.com/media/a4c9ad_0835d709f2ec4f569a7612d14d8f43dc~mv2.jpg/v1/fit/w_600,h_600,q_90/file.jpg",
  785: "https://static.wixstatic.com/media/a4c9ad_511ac8c1463b47ffbbc5c96d505e2a45~mv2.jpg/v1/fit/w_300,h_300,q_90/file.jpg",
  786: "https://static.wixstatic.com/media/a4c9ad_09b0668468f94192ac2f3d56ba804cb0~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  787: "https://static.wixstatic.com/media/a4c9ad_0b833616c7ad408ea72a6fde15832d47~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  788: "https://static.wixstatic.com/media/a4c9ad_8fa37d2daeed413e99f45c8579c4c026~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  789: "https://static.wixstatic.com/media/a4c9ad_d72423b41e104208b91f4b51e13c66d2~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  790: "https://static.wixstatic.com/media/a4c9ad_d72423b41e104208b91f4b51e13c66d2~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  795: "https://static.wixstatic.com/media/a4c9ad_16a702a75673489fb05aae50618439ed~mv2.jpg/v1/fit/w_225,h_225,q_90/file.jpg",
  800: "https://static.wixstatic.com/media/a4c9ad_e0e7e731199f42cebdfe8f432430d400~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  810: "https://static.wixstatic.com/media/a4c9ad_a24f150d52fd48cda22f6f2f00b50d01~mv2.webp/v1/fit/w_340,h_340,q_90/file.webp",
  811: "https://static.wixstatic.com/media/a4c9ad_ad4cd4c3ee4441fb803b179ebdfe67cb~mv2.jpg/v1/fit/w_700,h_700,q_90/file.jpg",
  812: "https://static.wixstatic.com/media/a4c9ad_57e4ea382fc84a80b917777de28ef90c~mv2.png/v1/fit/w_300,h_300,q_90/file.png",
  815: "https://static.wixstatic.com/media/a4c9ad_0397c602ebf64139b128f75c811d87d5~mv2.jpg/v1/fit/w_490,h_480,q_90/file.jpg",

  // Вино и игристое
  860: "https://static.wixstatic.com/media/a4c9ad_91db257264a24143af8562ef3aa04495~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  861: "https://static.wixstatic.com/media/a4c9ad_0941254cf3754b5ca5128d22f590b97c~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  862: "https://static.wixstatic.com/media/a4c9ad_a9f4c7e28d0e47fbb9f8100e40f03918~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  863: "https://static.wixstatic.com/media/a4c9ad_64f6801dc66a4649ae66974345a4f296~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  864: "https://static.wixstatic.com/media/a4c9ad_d19c3e2e30c0416da9df160902713622~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  870: "https://static.wixstatic.com/media/a4c9ad_3b8d52d675ee42d4889094ae3a67334a~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  871: "https://static.wixstatic.com/media/a4c9ad_250cdf67c6974945ae335ad6f3c1db31~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  873: "https://static.wixstatic.com/media/a4c9ad_8f436922317a41a69eba1ab2d899ae4a~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  874: "https://static.wixstatic.com/media/a4c9ad_e73863b78812442094766d32dfdb23a8~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  880: "https://static.wixstatic.com/media/a4c9ad_d8d7581176b74d32ab63d6dc8be778bc~mv2.jpg/v1/fit/w_500,h_500,q_90/file.jpg",
  882: "https://static.wixstatic.com/media/a4c9ad_c52a2f16061c45c4893609e31bc7ddca~mv2.webp/v1/fit/w_350,h_350,q_90/file.webp",
  883: "https://static.wixstatic.com/media/a4c9ad_ff495eb747bd4d25b286bd6eff22af1d~mv2.png/v1/fit/w_340,h_340,q_90/file.png",
  884: "https://static.wixstatic.com/media/a4c9ad_8a0fa78277464da9bdfa56769d46df03~mv2.jpg/v1/fit/w_600,h_600,q_90/file.jpg",
  891: "https://static.wixstatic.com/media/a4c9ad_6a55084944af4c6bb8460d07b76886da~mv2.webp/v1/fit/w_600,h_600,q_90/file.webp",
};

const CHE_WOLT_IMGS = {
  // Chechil delivery and Wolt photos override the older Google Drive/stock images.
  1: "https://imageproxy.wolt.com/assets/677bbf99afe75e6e9030377e?w=600",
  3: "https://imageproxy.wolt.com/assets/67adb03489f6b4551b29c53f?w=600",
  6: "https://imageproxy.wolt.com/assets/67697481df447703b56540a2?w=600",
  9: "https://imageproxy.wolt.com/assets/676974dc3cb4387c35c70d4d?w=600",
  11: "https://imageproxy.wolt.com/assets/67697528df447703b56543fd?w=600",
  14: "https://imageproxy.wolt.com/assets/676975023cb4387c35c70d4e?w=600",
  20: "https://imageproxy.wolt.com/assets/676975e499a539311e7312ac?w=600",
  21: "https://imageproxy.wolt.com/assets/6769760699a539311e7312af?w=600",
  22: "https://imageproxy.wolt.com/assets/6769761d99a539311e7312b7?w=600",
  23: "https://imageproxy.wolt.com/assets/6769763d99a539311e7312c1?w=600",
  24: "https://imageproxy.wolt.com/assets/676976a2df447703b5654434?w=600",
  25: "https://imageproxy.wolt.com/assets/676976563cb4387c35c712ba?w=600",
  27: "https://imageproxy.wolt.com/assets/676976873cb4387c35c712c7?w=600",
  30: "https://imageproxy.wolt.com/assets/67697707df447703b5654442?w=600",
  31: "https://imageproxy.wolt.com/assets/6769774399a539311e7312f1?w=600",
  36: "https://imageproxy.wolt.com/assets/676977cd3cb4387c35c712f6?w=600",
  37: "https://imageproxy.wolt.com/assets/676977ec99a539311e73130b?w=600",
  38: "https://imageproxy.wolt.com/assets/6769780299a539311e73130d?w=600",
  40: "https://imageproxy.wolt.com/assets/676978693cb4387c35c71343?w=600",
  51: "https://imageproxy.wolt.com/assets/67697904df447703b56544b1?w=600",
  61: "https://imageproxy.wolt.com/assets/67697f9e99a539311e73170a?w=600",
  62: "https://imageproxy.wolt.com/assets/68fa2c36f070793ad1fe3473?w=600",
  64: "https://imageproxy.wolt.com/assets/67697fd3df447703b5654b2f?w=600",
  65: "https://imageproxy.wolt.com/assets/67adb42cb6b7de2eca58d52c?w=600",
  70: "https://imageproxy.wolt.com/assets/67697e683cb4387c35c717ab?w=600",
  73: "https://imageproxy.wolt.com/assets/67697e513cb4387c35c717a8?w=600",
  74: "https://imageproxy.wolt.com/assets/67697e343cb4387c35c717a3?w=600",
  75: "https://imageproxy.wolt.com/assets/69fc81e6c47358e7ca1f5654?w=600",
  79: "https://imageproxy.wolt.com/assets/67adb27a2c28ca1ef7f48256?w=600",
  80: "https://imageproxy.wolt.com/assets/67adb29a2c28ca1ef7f4825e?w=600",
  81: "https://imageproxy.wolt.com/assets/67adb2a589f6b4551b29c61e?w=600",
  90: "https://imageproxy.wolt.com/assets/67697c213cb4387c35c71737?w=600",
  91: "https://imageproxy.wolt.com/assets/67697c013cb4387c35c7172d?w=600",
  92: "https://imageproxy.wolt.com/assets/67697bcd99a539311e73166c?w=600",
  93: "https://imageproxy.wolt.com/assets/67697be499a539311e731676?w=600",
  94: "https://imageproxy.wolt.com/assets/67697af23cb4387c35c713b8?w=600",
  95: "https://imageproxy.wolt.com/assets/67adac0689f6b4551b29c434?w=600",
  96: "https://imageproxy.wolt.com/assets/67697ef899a539311e7316ef?w=600",
  97: "https://imageproxy.wolt.com/assets/67697ee499a539311e7316e8?w=600",
  99: "https://imageproxy.wolt.com/assets/67697a2d3cb4387c35c713a3?w=600",
  100: "https://imageproxy.wolt.com/assets/676979fa99a539311e731628?w=600",
  102: "https://imageproxy.wolt.com/assets/67697a843cb4387c35c713aa?w=600",
  110: "https://imageproxy.wolt.com/assets/69fc822bc47358e7ca1f5688?w=600",
  111: "https://imageproxy.wolt.com/assets/676982963cb4387c35c7182c?w=600",
  130: "https://imageproxy.wolt.com/assets/676980a5df447703b5654b42?w=600",
  134: "https://imageproxy.wolt.com/assets/6769822d99a539311e73175f?w=600",
  136: "https://imageproxy.wolt.com/assets/676980ff99a539311e731732?w=600",
  138: "https://imageproxy.wolt.com/assets/676980523cb4387c35c717eb?w=600",
  140: "https://imageproxy.wolt.com/assets/690c9823429c9150f5650be0?w=600",
  141: "https://imageproxy.wolt.com/assets/676980bd3cb4387c35c717f6?w=600",
  152: "https://imageproxy.wolt.com/assets/67adb67889f6b4551b29c73e?w=600",
  154: "https://imageproxy.wolt.com/assets/67698453df447703b5654bc4?w=600",
  160: "https://imageproxy.wolt.com/assets/676985ec99a539311e7317c6?w=600",
  161: "https://imageproxy.wolt.com/assets/676985c03cb4387c35c71890?w=600",
  162: "https://imageproxy.wolt.com/assets/676985413cb4387c35c71887?w=600",
  164: "https://imageproxy.wolt.com/assets/676985d999a539311e7317c3?w=600",
  165: "https://imageproxy.wolt.com/assets/6769858bdf447703b5654bed?w=600",
  166: "https://imageproxy.wolt.com/assets/6769852a99a539311e7317b1?w=600",
  184: "https://imageproxy.wolt.com/assets/690c969f429c9150f5650bbf?w=600",
  950: "https://imageproxy.wolt.com/assets/67698e9fdf447703b5654cbf?w=600",
  951: "https://imageproxy.wolt.com/assets/67698ebbdf447703b5654cc1?w=600",
  952: "https://imageproxy.wolt.com/assets/67698e643cb4387c35c71971?w=600",
  953: "https://imageproxy.wolt.com/assets/67698e7d3cb4387c35c71973?w=600",
};

Object.assign(IMGS, ASTANA_ALKO_IMGS, CHE_WOLT_IMGS);

const MENU_DEFAULT = [
  { id:'nabory', name:'Наборы', emoji:'🥩', items:[
    { id:1,  name:'Мясные пленники', desc:'Стейки баранины, куриное филе, рибай, ролл из говядины, язык, овощи гриль, колбаска, картофель фри', price:27994, weight:'1800/450/140г' },
    { id:2,  name:'На троих', desc:'Рибай, стейк Тамагавк, Тибон, мозговая косточка, овощи гриль, картофельные дольки, соусы', price:22994, weight:'700/700/140г' },
    { id:3,  name:'4 Фарша', desc:'Колбаски из говядины, баранины, конины и курицы с картофелем и хрустящим салатом', price:14994, weight:'800/800/120/140г' },
    { id:4,  name:'Степное жаркое', desc:'Обжаренный картофель, тушёное мясо баранины, говядины с овощами', price:14494 },
    { id:5,  name:'Южане', desc:'Баранья рулька, колбаска из конины, стейк из говядины, чикен-стейки, луковые кольца, картофельные дольки', price:22294 },
    { id:6,  name:'Spice Birds', desc:'Аппетитные крылья в соусах: медовый барбекю, терияки, буффало и кочудян', price:10994, weight:'1800/80г' },
    { id:7,  name:'Hot Chart', desc:'Куриные наггетсы, луковые кольца, крылья дьяболо, сухарики к пиву, начос и картофельные шарики', price:8994 },
    { id:8,  name:'Хочу всё', desc:'Мини чебуреки с мясом, сырные наггетсы, луковые кольца, крылья BBQ, жареные колбаски', price:9994 },
    { id:9,  name:'Золото Маккены', desc:'Куриные наггетсы, мини-чебуреки с мясом, картофельные хэшбрауны, сырные наггетсы, луковые кольца', price:7994, weight:'800/200г' },
    { id:10, name:'Oktoberfest', desc:'Ассорти из жареных и копчёных колбасок к пиву', price:7494, weight:'600/100г' },
    { id:11, name:'Чегули', desc:'Жареный/копчёный сыр чечил, хрустящие картофельные чипсы, чешские гарлики и мини-чебуречки', price:5994, weight:'500/70г' },
    { id:12, name:'Креветки на Chili', desc:'Аппетитные тигровые креветки в хрустящей панировке и ароматных пряных соусах', price:14994, weight:'700/120г' },
    { id:13, name:'Много жареных креветок', desc:'Микс из жареных дальневосточных и азиатских креветок', price:14994, weight:'750/50г' },
    { id:14, name:'Рекамореокеан', desc:'Жареная мойва, кольца кальмара, жареные креветки, рыбные пальчики, рыба в кляре, соусы тар-тар, айоли, сладкий васаби', price:14994, weight:'1100/200г' },
    { id:15, name:'Утомлённый', desc:'Томлёное мясо говядины, конины, барашка, куриных ножек + овощи и картофель', price:27994 },
  ]},
  { id:'zakuski', name:'Закуски', emoji:'🍖', items:[
    { id:20, name:'Красница', desc:'Маринованная сёмга, нежный творожный крем, хрустящие огурцы и руккола с мягкой ржаной булочкой', price:3694, weight:'100/100/50г' },
    { id:21, name:'Каз Мяс', desc:'Аппетитные кусочки ростбифа, сочные казы и бекон из конины', price:5794, weight:'300/30г' },
    { id:22, name:'4 Сыра', desc:'Гауда, благородный блю чиз, мягкий молочный бри и молодой твёрдый сыр с грушей, виноградом и мёдом', price:4294, weight:'200/150/30г' },
    { id:23, name:'Соленья и маринады', desc:'Собрали всё самое вкусное к напиткам покрепче', price:4494, weight:'700г' },
    { id:24, name:'Роллы из овощей', desc:'Запечённые цукини, ароматные баклажаны и сладкий перец со сливочно-творожной начинкой', price:2794, weight:'420г' },
    { id:25, name:'Сельдь собственного посола', desc:'Сельдь с обжаренным картофелем, ароматным красным лучком, хрустящими корнишонами и горчичным маслом', price:2794, weight:'200/200/50г' },
    { id:26, name:'Строганина из конины', desc:'Ломтики малосольного копчёного бекона из конины с пикантной аджикой и кусочками ржаного хлеба', price:3294, weight:'200г' },
    { id:27, name:'Огород', desc:'Набор из свежих овощей и ароматной зелени', price:2794, weight:'400/50г' },
  ]},
  { id:'salaty', name:'Салаты', emoji:'🥗', items:[
    { id:30, name:'Салат Грильята', desc:'Кусочки запечённого ростбифа, микс-салат и овощи гриль под оливково-горчичным соусом', price:3294, weight:'340г' },
    { id:31, name:'Салат Detox', desc:'Отварная свекла, сочная груша и брынза, шпинат с кисло-сладкой заправкой', price:2294, weight:'370г' },
    { id:32, name:'Тёплый салат с мясом', desc:'Обжаренные в соевом соусе кусочки говядины с цукини, баклажанами, перцем, помидорами и сельдереем', price:3294, weight:'400г' },
    { id:33, name:'Салат с курицей, грибами и микс-салатом', desc:'В ореховом соусе', price:2594, weight:'230г' },
    { id:34, name:'Салат Нисуаз с тунцом', desc:'Насыщенный по вкусу и содержанию салат для ценителей классики', price:3294, weight:'370г' },
    { id:35, name:'Салат Седан Баклажан', desc:'Пикантный кисло-сладкий соус и ароматные томаты, обжаренный баклажан', price:2494 },
    { id:36, name:'Салат от Шефа', desc:'Сочный ростбиф, копёная куриная грудка, обжаренные шампиньоны, маринованные огурчики, хрустящий салат и сладкий перец под соусом провансаль', price:2994, weight:'380г' },
    { id:37, name:'Чезарио с хрустящими креветками', desc:'Хрустящие креветки, брокколи, зелень, перепелиные яйца, помидоры черри и фирменная заправка', price:3194, weight:'285г' },
    { id:38, name:'Чезарио с хрустящей курочкой', desc:'Хрустящая курочка, брокколи, зелень, перепелиные яйца, помидоры черри и фирменная заправка', price:2494, weight:'320г' },
    { id:39, name:'С курицей терияки и манго', desc:'Курица в соусе терияки, кусочки манго, шпинат, огурцы, брокколи', price:2494, weight:'250г' },
    { id:40, name:'Хориатики с фокаччо', desc:'Греческая классика: спелые помидоры и огурцы, перец, маслины, солоноватая фета, хрустящие листья, подаём на хлебной лепёшке', price:3494, weight:'600г' },
    { id:41, name:'Салат с сёмгой, авокадо и апельсином', desc:'С микс-салатом, томатами черри и слайсами огурца под медово-горчичной заправкой', price:3494, weight:'350г' },
  ]},
  { id:'supy', name:'Супы', emoji:'🍲', items:[
    { id:50, name:'Суп с говяжьим ребром', desc:'Нутом и овощами', price:3294, weight:'500г' },
    { id:51, name:'Том Ям', desc:'Суп с морепродуктами и рисом', price:3494, weight:'500г' },
    { id:52, name:'Суп Чикен Том Ям', desc:'Ароматный пикантный суп с куриной грудкой, шпинатом, шиитаке и тёплым рисом', price:2494, weight:'500г' },
    { id:53, name:'Крем суп Грибное Капучино', desc:'Ароматный, вкусный и согревающий, как утренний кофе', price:1994 },
    { id:54, name:'Рамен с курицей', desc:'Микс лапши, поджаренного мяса, грибов шиитаке, шпината и яйца', price:2794, weight:'500г' },
    { id:55, name:'Рамен с говядиной', desc:'Микс лапши, поджаренного мяса, грибов шиитаке, шпината и яйца', price:3294, weight:'500г' },
  ]},
  { id:'grill', name:'Гриль', emoji:'🥩', items:[
    { id:60, name:'Овечкин стейк', desc:'Идеально под бокал красного', price:5694 },
    { id:61, name:'Ковбой стейк', desc:'Рибай на кости с прожаркой по вашему желанию', price:5994, weight:'330/300/70г' },
    { id:62, name:'Пеппер стейк', desc:'Стейк из говядины в пряном перце с обжаренными грибами и картофелем фри', price:6294, weight:'400/100/30г' },
    { id:63, name:'Стейк Tamanawk', desc:'Большой стейк с овощами и пеппер соусом', price:9494, weight:'600/300/70г' },
    { id:64, name:'Рибай стейк', desc:'Классический стейк с обжаренной фасолью и сладкой хрустящей кукурузой', price:5794, weight:'250/300/70г' },
    { id:65, name:'Бургер', desc:'Крафтовый бургер на булочке бриошь с двойной котлетой из говядины, беконом из конины, на сырном соусе', price:3594, weight:'300/100/30г' },
    { id:66, name:'Азиаго стейк', desc:'С картофелем фри, обжаренными овощами, под пикантным соусом', price:4994, weight:'230/180/70г' },
  ]},
  { id:'skovorodki', name:'Сковородки', emoji:'🍳', items:[
    { id:70, name:'Тори терияки', desc:'Картофель фри с овощами и куриным филе в соусе терияки', price:2994, weight:'550г' },
    { id:71, name:'Томлёный язык', desc:'В сливочно-грибном соусе с цветной капустой в сухарях', price:4494, weight:'250/100г' },
    { id:72, name:'Цыплёнок XXL', desc:'Половина цыплёнка в хрустящей панировке с салатом Цезарь и томатным соусом', price:4294 },
    { id:73, name:'Говядина Ля Ру', desc:'Обжаренные кусочки говядины, запечённые в сливочном соусе с ароматным сыром, корнишонами, грибами и картофелем', price:3494, weight:'450г' },
    { id:74, name:'Курица Ля Ру', desc:'Обжаренные кусочки курицы, запечённые в сливочном соусе с ароматным сыром, брокколи, грибами и картофелем', price:3194, weight:'450г' },
    { id:75, name:'Beefштекс', desc:'Под сливочным соусом с грибами, беконом из конины и сочи с куркумой', price:4294 },
    { id:76, name:'Мясо жарких степей', desc:'Говядина обжаренная с полугорьким перцем, луком и картофелем', price:3994 },
    { id:77, name:'Итальянский пирог', desc:'Слоёная запеканка с начинкой из картофеля, мясного рагу болоньез, сливочного соуса со шпинатом, сыром моцарелла и колбасок Пепперони', price:3594 },
    { id:78, name:'Голубцы из Поднебесной', desc:'Фарш из говядины с овощами в листьях китайской капусты, с рисом и кисло-сладким соусом', price:2594, weight:'550г' },
    { id:79, name:'Колбаски ручной работы (говядина)', desc:'С картофелем и хрустящим салатом', price:3794, weight:'200/200/100/30г' },
    { id:80, name:'Колбаски ручной работы (баранина)', desc:'С картофелем и хрустящим салатом', price:3994, weight:'200/200/100/30г' },
    { id:81, name:'Колбаски ручной работы (конина)', desc:'С картофелем и хрустящим салатом', price:3994, weight:'200/200/100/30г' },
    { id:82, name:'Портобелло', desc:'Запечённые шампиньоны, фаршированные копчёной курицей с сыром и сливками в сливочно-шпинатном соусе', price:3194, weight:'350г' },
  ]},
  { id:'finger', name:'Finger Food', emoji:'🍗', items:[
    { id:90,  name:'Крылья Буффало', desc:'Жареные куриные крылья под соусом Буффало', price:3494, weight:'300г' },
    { id:91,  name:'Острая Пуизиана', desc:'Жареные куриные крылья в соусе кочудян', price:3494, weight:'300г' },
    { id:92,  name:'Медовый BBQ', price:3494, weight:'300г' },
    { id:93,  name:'Крылья Терияки', desc:'Жареные куриные крылья в соусе терияки', price:3494, weight:'300г' },
    { id:94,  name:'Мини-чебуречки со сметаной', price:2594, weight:'250/50г' },
    { id:95,  name:'Сырные наггетсы', price:2494, weight:'200/50г' },
    { id:96,  name:'Картофельные дольки', desc:'Дольки картофеля со сметаной', price:794, weight:'200/50г' },
    { id:97,  name:'Картофель фри', desc:'Ломтики картофеля с соусом на выбор', price:1194, weight:'150/50г' },
    { id:98,  name:'Крылья хрустящий CFC', price:3494, weight:'450/50г' },
    { id:99,  name:'Чечил копчёный', price:1694, weight:'125г' },
    { id:100, name:'Чешские гарлики', desc:'Самая пивная закуска', price:1494, weight:'100/50г' },
    { id:101, name:'Луковые кольца с соусом тартар', price:1094, weight:'200/30г' },
    { id:102, name:'Чечил жареный', desc:'Авторская подача', price:1894, weight:'100г' },
    { id:103, name:'Пивная тройка (курт, арахис, миндаль)', price:2794, weight:'100/80/80г' },
    { id:104, name:'Чипсы картофельные со сметаной', price:1494, weight:'120/50г' },
  ]},
  { id:'mangal', name:'Мангал', emoji:'🔥', items:[
    { id:110, name:'Большой шашлычный набор (12 палочек)', desc:'Излюбленный способ наглядно показать гостю, как проходят наши семейные застолья', price:29994, weight:'2200/150/100/140г' },
    { id:111, name:'Шашлычный набор (8 палочек)', price:14994, weight:'1400/150/50/90г' },
    { id:112, name:'Набор Южный (6 палочек)', price:17794 },
    { id:113, name:'Шашлык из баранины', price:3294, weight:'120г' },
    { id:114, name:'Шашлык из корейки барашка', price:4294, weight:'200г' },
    { id:115, name:'Шашлык из бараньих рёбрышек', price:3294, weight:'200г' },
    { id:116, name:'Люля-кебаб из баранины', price:2494, weight:'180г' },
    { id:117, name:'Люля-кебаб из курицы', price:1994, weight:'160г' },
    { id:118, name:'Шашлык из печени', desc:'Маринованные кусочки печени в тонкой жировой оболочке', price:1794, weight:'200г' },
    { id:119, name:'Шашлык из шампиньонов', price:1794, weight:'110г' },
    { id:120, name:'Шашлык Наполеон', price:2494, weight:'180г' },
    { id:121, name:'Шашлык из курицы', price:1994, weight:'210г' },
    { id:122, name:'Шашлык из утиной грудки', price:1694, weight:'180г' },
    { id:123, name:'Шашлык из рыбы', price:2994, weight:'180г' },
  ]},
  { id:'fish', name:'Рыба & Море', emoji:'🐟', items:[
    { id:130, name:'Филе сёмги', desc:'В сливочном соусе из вяленых помидор со шпинатом и рисом', price:4994, weight:'400г' },
    { id:131, name:'Филе морского окуня', desc:'На рисе с брокколи, пармезаном и сливочным соусом со шпинатом', price:2994, weight:'330г' },
    { id:132, name:'Креветки Бьянко', desc:'Тигровые креветки в сливочном соусе с кусочками вяленых помидор на запечённом оладушке из цукини', price:4294, weight:'200/150г' },
    { id:133, name:'Лосось Philo', desc:'Филе лосося в сливочном соусе со шпинатом, запечённое в тесте Фило', price:4494 },
    { id:134, name:'Мидии блю чиз', desc:'Мидии в ароматном сливочном соусе с добавлением дор блю, подаём с ржаной булочкой', price:4994, weight:'400г' },
    { id:135, name:'Креветки Smak', desc:'Тигровые креветки в хрустящей панировке на миксе листьев салата с соусом на выбор: лайм чили, сладкий васаби, медовый чили, мятный чили', price:3994, weight:'200/100/30г' },
    { id:136, name:'Finger Fish & Potato', desc:'Рыбные палочки в хрустящей панировке с деревенским картофелем и соусом тар-тар', price:2694, weight:'150/200/30г' },
    { id:137, name:'Азиатские креветки Sweet Chili', desc:'Обжаренные в чесночном масле тигровые креветки с хрустящим картофелем фри', price:5794, weight:'300/100г' },
    { id:138, name:'Жареные креветки', price:4494, weight:'250/50г' },
    { id:139, name:'Rings & Chips', desc:'Кольца кальмара в хрустящей панировке и картофель фри с чесночным соусом', price:3494, weight:'200/100/30г' },
    { id:140, name:'Fish & Chips', desc:'Кусочки рыбы с хрустящей корочкой, картофель фри и соус', price:3594, weight:'300/100/50г' },
    { id:141, name:'Мойва CFC', desc:'Мойва в хрустящей панировке с соусом Айоли', price:3294, weight:'200/50г' },
  ]},
  { id:'pasta', name:'Паста', emoji:'🍝', items:[
    { id:150, name:'Паста с сёмгой', desc:'Шпинатные феттучини. Нежная рыба, шпинат и соус песто', price:3294, weight:'400г' },
    { id:151, name:'Паста Bolognese Al Formajjio', desc:'Паста с мясным рагу под сыром моцарелла', price:2694, weight:'400г' },
    { id:152, name:'Чикен Альфредо', desc:'Папарделли. Любимая паста с ароматным сливочно-грибным рагу и кусочками куриного филе', price:2694, weight:'500г' },
    { id:153, name:'Gambero', desc:'Фарфалле. Тигровые креветки, сливочно-чесночный соус со шпинатом и песто из ароматных вяленых томатов', price:3294, weight:'450г' },
    { id:154, name:'Карбонара с беконом из конины', desc:'Пингвини', price:3294, weight:'450г' },
  ]},
  { id:'pizza', name:'Пицца', emoji:'🍕', items:[
    { id:160, name:'Пицца Филадельфия', desc:'Охлаждённая сёмга, сливочный сыр, руккола', price:3494, weight:'450г' },
    { id:161, name:'Red Hot Chili Pizza', desc:'Для любителей погорячее. Мясной фарш, запечённый перец', price:3494, weight:'540г' },
    { id:162, name:'Salame & Mushrooms', desc:'Салями, шампиньоны, маслины и оливки', price:2794, weight:'450г' },
    { id:163, name:'Пицца Bonito', desc:'Кусочки сёмги, шпинат, помидоры и стружка тунца', price:3994, weight:'500г' },
    { id:164, name:'Chicken Pizza BBQ', desc:'Копчёная курица, копчёные колбаски, пеперони и грибы', price:3294, weight:'500г' },
    { id:165, name:'Пицца Формаджи', desc:'Самая сырная пицца', price:3294, weight:'350г' },
    { id:166, name:'Salame & Salame', desc:'Двойной вкус: пикантная салями пепперони и копчёная салями', price:2994, weight:'420г' },
    { id:167, name:'Грибоедов и шпинат', desc:'Пицца с грибами, сырным соусом и свежим шпинатом', price:2994, weight:'490г' },
    { id:168, name:'Пицца Грибы и Фарш', desc:'Пицца с обжаренными грибами и фаршем', price:3494, weight:'420г' },
    { id:169, name:'Pizza La Parma', desc:'Пицца с подкопчённой индейкой, ароматной рукколой, оливковым маслом, фисташками и пармезаном', price:2994, weight:'420г' },
    { id:170, name:'Фокаччо', desc:'Хрустящая итальянская лепёшка с соусом из свежего базилика с чесноком и оливковым маслом', price:794, weight:'250г' },
  ]},
  { id:'deserty', name:'Десерты', emoji:'🍰', items:[
    { id:180, name:'Чизкейк', price:1994, weight:'200г' },
    { id:181, name:'Медовый торт Coco Jambo', desc:'Медовые коржи с пропиткой из кокосового молока, сливочно-творожным кремом, покрытые шоколадной глазурью и грецкими орехами', price:1994, weight:'250г' },
    { id:182, name:'Бельгийские вафли с бананом', desc:'С карамельным соусом + мороженое на выбор', price:2294, weight:'350г' },
    { id:183, name:'Тёплый шоколадный Mug Cake', desc:'Шарик мороженого на выбор', price:1994, weight:'300г' },
    { id:184, name:'Фруктовая нарезка', desc:'С вином — настоящее гастрономическое путешествие', price:3794, weight:'750/50г' },
    { id:185, name:'Шарик мороженого', desc:'Шоколад, ваниль, клубника или фисташка', price:494, weight:'50г' },
  ]},
];

// === CMS INTEGRATION ===
function filterHidden(arr) {
  return arr
    .filter(cat => !cat.hidden)
    .map(cat => ({ ...cat, items: cat.items.filter(it => !it.hidden) }))
    .filter(cat => cat.items.length > 0);
}
function mergeCMSImages(menuData) {
  for (const cat of menuData) {
    for (const item of cat.items) {
      // CMS image always wins — overwrite even if IMGS already has a value
      if (item.img && item.img.trim()) {
        IMGS[item.id] = item.img.trim();
      }
    }
  }
}
function loadCMS() {
  try {
    const rawK = localStorage.getItem('chechil_menu');
    const rawB = localStorage.getItem('chechil_bar');
    const kitchen = rawK ? JSON.parse(rawK) : null;
    const bar     = rawB ? JSON.parse(rawB) : null;

    // Debug: log CMS status to console
    if (kitchen) {
      const imgCount = kitchen.reduce((n, cat) => n + cat.items.filter(i => i.img && i.img.trim()).length, 0);
      console.log(`[CMS] Кухня загружена: ${kitchen.length} категорий, ${imgCount} фото из CMS`);
    }
    if (bar) {
      const imgCount = bar.reduce((n, cat) => n + cat.items.filter(i => i.img && i.img.trim()).length, 0);
      console.log(`[CMS] Бар загружен: ${bar.length} категорий, ${imgCount} фото из CMS`);
    }
    if (!kitchen && !bar) console.log('[CMS] Данные не найдены в localStorage');

    return {
      kitchen: (kitchen && Array.isArray(kitchen) && kitchen.length) ? filterHidden(kitchen) : null,
      bar:     (bar     && Array.isArray(bar)     && bar.length)     ? filterHidden(bar)     : null,
    };
  } catch(e) { console.warn('CMS load error', e); return { kitchen: null, bar: null }; }
}
const _cms = loadCMS();
const MENU = _cms.kitchen || MENU_DEFAULT;
if (_cms.kitchen) {
  mergeCMSImages(_cms.kitchen);
  console.log('[CMS] Применены фото кухни в IMGS');
}
if (_cms.bar) {
  mergeCMSImages(_cms.bar);
  console.log('[CMS] Применены фото бара в IMGS');
}
// === END CMS INTEGRATION (part 1 of 2) ===

let mode='delivery', cart={}, isCartOpen=false;
const IS_IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_MOBILE_SAFARI = IS_IOS && /Safari/i.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);
const USE_LIGHT_IOS_MODE = IS_MOBILE_SAFARI || (IS_IOS && window.innerWidth < 768);
let _menuBuildToken = 0;
let _activeCatIndex = 0;

if (USE_LIGHT_IOS_MODE) {
  document.documentElement.classList.add('ios-safari');
}

function gdriveUrl(id) { return `https://drive.google.com/thumbnail?id=${id}&sz=w400`; }

function transparentImgSrc() {
  return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="108" height="115" viewBox="0 0 108 115"%3E%3C/svg%3E';
}

function buildMenuImg(imgUrl, safeName, itemId) {
  if (!imgUrl) return '';
  const srcAttrs = USE_LIGHT_IOS_MODE
    ? `src="${transparentImgSrc()}" data-src="${imgUrl}"`
    : `src="${imgUrl}"`;
  return `<img ${srcAttrs} alt="${safeName}" loading="lazy" decoding="async" fetchpriority="low" width="108" height="115" onclick="openLightbox(this.dataset.src || this.src, this.alt); event.stopPropagation();" onerror="handleMenuImageError(this, ${itemId})">`;
}

function loadDeferredImage(img) {
  if (!img || !img.dataset || !img.dataset.src) return;
  img.src = img.dataset.src;
  img.removeAttribute('data-src');
}

let _menuImgObserver = null;
function initDeferredMenuImages(root) {
  const scope = root || document;
  const imgs = Array.from(scope.querySelectorAll('img[data-src]'));
  if (!imgs.length) return;

  if ('IntersectionObserver' in window) {
    if (!_menuImgObserver) {
      _menuImgObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          loadDeferredImage(entry.target);
          _menuImgObserver.unobserve(entry.target);
        });
      }, { rootMargin: USE_LIGHT_IOS_MODE ? '600px 0px' : '300px 0px' });
    }
    imgs.forEach(img => _menuImgObserver.observe(img));

    // Fallback: через 800мс принудительно грузим всё что уже в viewport
    // (Safari иногда не стреляет Observer при первом рендере)
    setTimeout(() => {
      const remaining = document.querySelectorAll('img[data-src]');
      remaining.forEach(img => {
        const rect = img.getBoundingClientRect();
        if (rect.top < window.innerHeight + 600) {
          loadDeferredImage(img);
          if (_menuImgObserver) _menuImgObserver.unobserve(img);
        }
      });
    }, 800);
    return;
  }

  imgs.forEach((img, i) => setTimeout(() => loadDeferredImage(img), i * 40));
}

function enterMode() {
  setTimeout(initPromoStrip, 0);
  setTimeout(initHappyHoursBanner, 0);
  buildCats(); buildMenu();
}

function buildCats() {
  const scroll = document.getElementById('cats');
  const allCats = [...MENU, ...BAR_MENU];
  _activeCatIndex = 0;
  scroll.innerHTML = allCats.map((c, i) => {
    const hasPromo = c.promoDay && c.promoDay === todayDay;
    const badge = hasPromo ? '🔥' : '';
    return `<button class="cat-pill ${i===0?'active':''}" onclick="scrollToSec('${c.id}',this)">${c.emoji}${badge} ${c.name}</button>`;
  }).join('');
}

function sortByPriceDesc(items) {
  return [...items].sort((a, b) => b.price - a.price);
}

function buildMenu() {
  _cachedSecs = null; // сбрасываем кэш секций при пересборке меню
  // Сбрасываем Observer — старые img[data-src] уже не нужны
  if (_menuImgObserver) { _menuImgObserver.disconnect(); _menuImgObserver = null; }
  const token = ++_menuBuildToken;
  const menuContent = document.getElementById('menu-content');
  menuContent.innerHTML = '';

  const appendSection = (cat, renderer, countText) => {
    if (token !== _menuBuildToken) return null;
    const sec = document.createElement('div');
    sec.className = 'menu-section';
    sec.id = 'sec-' + cat.id;
    const hasPromo = cat.promoDay && cat.promoDay === todayDay;
    const suffix = hasPromo ? ' 🔥' : '';
    sec.innerHTML = `<div class="sec-head"><span class="sec-title">${cat.name}</span><span class="sec-count">${cat.items.length} ${countText}${suffix}</span></div><div class="cards-grid">${sortByPriceDesc(cat.items).map(it => renderer(it)).join('')}</div>`;
    menuContent.appendChild(sec);
    initDeferredMenuImages(sec);
    return sec;
  };

  const appendBarExtras = () => {
    if (token !== _menuBuildToken) return;
    const divider = document.createElement('div');
    divider.className = 'bar-divider';
    divider.innerHTML = '<div class="bar-divider-line"></div><div class="bar-divider-text">★ БАР ★</div><div class="bar-divider-line"></div>';
    menuContent.appendChild(divider);

    if (todayPromo) {
      const banner = document.createElement('div');
      banner.className = 'promo-banner ' + todayPromo.cls;
      banner.innerHTML = `<span class="promo-icon">${todayPromo.icon}</span><div class="promo-text"><div class="promo-name">${todayPromo.name}</div><div class="promo-desc">${todayPromo.desc}</div></div><div class="promo-badge">${todayPromo.badge}</div>`;
      menuContent.appendChild(banner);
    }
  };

  const sections = [
    ...MENU.map(cat => ({ cat, renderer: card, countText: 'блюд', before: null })),
    { before: appendBarExtras },
    ...BAR_MENU.map(cat => ({ cat, renderer: barCard, countText: 'позиций', before: null }))
  ];

  if (!USE_LIGHT_IOS_MODE) {
    sections.forEach(part => {
      if (part.before) part.before();
      else appendSection(part.cat, part.renderer, part.countText);
    });
    setTimeout(initWikiImageLoader, 100);
    return;
  }

  let i = 0;
  const buildNext = () => {
    if (token !== _menuBuildToken) return;
    const start = performance.now();
    while (i < sections.length && performance.now() - start < 10) {
      const part = sections[i++];
      if (part.before) part.before();
      else appendSection(part.cat, part.renderer, part.countText);
    }
    if (i < sections.length) {
      requestAnimationFrame(buildNext);
    } else {
      setTimeout(initWikiImageLoader, 100);
    }
  };
  requestAnimationFrame(buildNext);
}

function card(it) {
  const imgUrl = (it.img && it.img.trim()) ? it.img.trim() : IMGS[it.id];
  const safeName = it.name.replace(/'/g, "&#39;");
  const imgHtml = buildMenuImg(imgUrl, safeName, it.id);
  const emoji = it.emoji || '🍽️';
  const inCart = cart[it.id] || 0;
  const btn = inCart > 0
    ? `<div class="qty-ctrl" id="qc-${it.id}"><button onclick="chg(${it.id},-1,event)">−</button><span id="qn-${it.id}">${inCart}</span><button onclick="chg(${it.id},1,event)">+</button></div>`
    : `<button class="add-btn" id="ab-${it.id}" onclick="add(${it.id},event)">+</button>`;
  const hh = isHappyHour();
  const salePrice = hh ? Math.round(it.price * 0.8) : null;
  const priceHtml = hh
    ? `<div><span class="price-old">${it.price.toLocaleString('ru-RU')} ₸</span><span class="price-sale">${salePrice.toLocaleString('ru-RU')} ₸ <span class="sale-fire">⚡</span></span>${it.weight?`<div class="card-wt">${it.weight}</div>`:''}</div>`
    : `<div><div class="card-price">${it.price.toLocaleString('ru-RU')}<span>₸</span></div>${it.weight?`<div class="card-wt">${it.weight}</div>`:''}</div>`;
  return `<div class="menu-card" id="card-${it.id}" style="position:relative">
    ${hh ? '<div class="sale-tag">−20%</div>' : ''}
    <div class="card-img">${imgHtml}<span class="fallback" style="display:${imgUrl?'none':'flex'}">${emoji}</span></div>
    <div class="card-body">
      <div><div class="card-name">${it.name}</div>${it.desc?`<div class="card-desc">${it.desc}</div>`:''}</div>
      <div class="card-bottom">
        ${priceHtml}
        ${btn}
      </div>
    </div>
  </div>`;
}

function add(id, e) {
  if(e) e.stopPropagation();
  cart[id] = (cart[id]||0)+1;
  refreshCard(id); updateUI(); toast('Добавлено! 🎉');
}

function chg(id, d, e) {
  if(e) e.stopPropagation();
  cart[id] = (cart[id]||0)+d;
  if(cart[id]<=0) delete cart[id];
  refreshCard(id); updateUI();
  if(isCartOpen) renderSheet();
}

function refreshCard(id) {
  // Check bar items first
  let barItem = null;
  for (const cat of BAR_MENU) { barItem = cat.items.find(i => i.id === id); if (barItem) break; }
  
  const c2 = document.getElementById('card-' + id);
  if (!c2) return;
  const bottom = c2.querySelector('.card-bottom');
  const old = bottom.querySelector('.add-btn,.qty-ctrl');
  if (old) old.remove();
  const inCart = cart[id] || 0;
  const div = document.createElement('div');
  if (inCart > 0) {
    div.className = 'qty-ctrl'; div.id = 'qc-' + id;
    div.innerHTML = `<button onclick="chg(${id},-1,event)">−</button><span id="qn-${id}">${inCart}</span><button onclick="chg(${id},1,event)">+</button>`;
  } else {
    div.className = 'add-btn'; div.id = 'ab-' + id; div.textContent = '+';
    div.onclick = (e) => add(id, e);
  }
  bottom.appendChild(div);
}

function qty() { return Object.values(cart).reduce((a,b)=>a+b,0); }
function total() {
  let t = 0;
  for (const [idStr, q] of Object.entries(cart)) {
    const id = +idStr;
    let found = false;
    for (const cat of MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it) { t += getItemPrice(it, true) * q; found = true; break; }
    }
    if (!found) for (const cat of BAR_MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it) { t += getItemPrice(it, false) * q; break; }
    }
  }
  return t;
}

// ===== ANIMATED COUNTER FOR STICKY BAR =====
let _animSumFrame = null;
let _animCountFrame = null;
let _currentDisplaySum = 0;
let _currentDisplayCount = 0;

function animateValue(from, to, duration, onUpdate, onDone) {
  const start = performance.now();
  const diff = to - from;
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease out cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    const val = Math.round(from + diff * ease);
    onUpdate(val);
    if (progress < 1) {
      return requestAnimationFrame(step);
    } else {
      onUpdate(to);
      if (onDone) onDone();
    }
  }
  return requestAnimationFrame(step);
}

function updateStickyAnimated(newSum, newCount) {
  const sumEl = document.getElementById('s-sum');
  const countEl = document.getElementById('s-count');
  if (!sumEl || !countEl) return;

  // Cancel ongoing animations
  if (_animSumFrame) cancelAnimationFrame(_animSumFrame);
  if (_animCountFrame) cancelAnimationFrame(_animCountFrame);

  const fromSum = _currentDisplaySum;
  const fromCount = _currentDisplayCount;

  // Short duration: 300ms — feels snappy but visible
  _animSumFrame = animateValue(fromSum, newSum, 300, val => {
    sumEl.textContent = val.toLocaleString('ru-RU') + ' ₸';
  });
  _animCountFrame = animateValue(fromCount, newCount, 200, val => {
    countEl.textContent = val;
  });

  _currentDisplaySum = newSum;
  _currentDisplayCount = newCount;
}
// ===== END ANIMATED COUNTER =====

function updateUI() {
  const q=qty(), t=total();
  const cc=document.getElementById('cart-count');
  if(q>0){cc.style.display='flex';cc.textContent=q;}else{cc.style.display='none';}
  const sb=document.getElementById('sticky-bar');
  if(q>0){
    sb.classList.add('show');
    updateStickyAnimated(t, q);
    updateStickyDeliveryRing(t);
  }else{
    sb.classList.remove('show');
    _currentDisplaySum = 0;
    _currentDisplayCount = 0;
    removeStickyDeliveryRing();
  }
}

function updateStickyDeliveryRing(t) {
  if (mode !== 'delivery') { removeStickyDeliveryRing(); return; }
  // Скрываем кружок если доставка недоступна из-за акций
  if (!shouldShowFreeDeliveryProgress()) { removeStickyDeliveryRing(); return; }
  const sb = document.getElementById('sticky-bar');
  if (!sb) return;

  let ringEl = document.getElementById('sticky-dring');
  const r = 14, circ = +(2 * Math.PI * r).toFixed(2);
  const pct = Math.min(t / FREE_DELIVERY_MIN, 1);
  const offset = +(circ - pct * circ).toFixed(2);
  const isDone = pct >= 1;

  if (!ringEl) {
    ringEl = document.createElement('div');
    ringEl.id = 'sticky-dring';
    ringEl.className = 'sticky-delivery-ring';
    ringEl.innerHTML = `<svg viewBox="0 0 36 36"><circle class="sdr-track" cx="18" cy="18" r="${r}"/><circle class="sdr-progress${isDone?' done':''}" id="sdr-p" cx="18" cy="18" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/></svg><span class="sdr-emoji">${isDone?'🎁':'🛵'}</span>`;
    // Insert before sticky-btn
    const btn = sb.querySelector('.sticky-btn');
    if (btn) sb.insertBefore(ringEl, btn);
    else sb.appendChild(ringEl);
  } else {
    const prog = document.getElementById('sdr-p');
    if (prog) {
      prog.style.strokeDashoffset = offset;
      prog.className = 'sdr-progress' + (isDone ? ' done' : '');
    }
    const emoji = ringEl.querySelector('.sdr-emoji');
    if (emoji) emoji.textContent = isDone ? '🎁' : '🛵';
  }
}

function removeStickyDeliveryRing() {
  const el = document.getElementById('sticky-dring');
  if (el) el.remove();
}

// Legacy stubs (no longer used but kept to avoid errors)
function updateDeliveryRing() {}
function removeDeliveryRing() {}

function openCart() {
  isCartOpen = true;
  document.getElementById('overlay').classList.add('open');
  const sheet = document.getElementById('sheet');
  sheet.classList.add('open');
  // Lock body scroll but allow sheet to scroll
  document.body.style.overflow = 'hidden';
  renderSheet();
}

function closeCart() {
  isCartOpen = false;
  document.getElementById('overlay').classList.remove('open');
  document.getElementById('sheet').classList.remove('open');
  document.body.style.overflow = '';
  // Reset sheet position in case keyboard moved it
  const sheet = document.getElementById('sheet');
  sheet.style.bottom = '';
  sheet.style.height = '';
}

// ===== KEYBOARD HANDLING FOR SHEET (Instagram, Safari, Chrome) =====
(function() {
  var sheet = null;
  var baseHeight = null;
  var viewportFrame = null;

  function getSheet() {
    if (!sheet) sheet = document.getElementById('sheet');
    return sheet;
  }

  function applyViewportResize() {
    var s = getSheet();
    if (!s || !s.classList.contains('open')) return;

    var vvh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var vvOffsetTop = window.visualViewport ? window.visualViewport.offsetTop : 0;

    // Available height from top of visible viewport
    var availH = vvh;

    // Sheet should be max 88% of available viewport
    var maxH = Math.round(availH * 0.88);

    s.style.height = maxH + 'px';
    s.style.maxHeight = maxH + 'px';

    // Position sheet at bottom of visual viewport
    // bottom = distance from bottom of layout viewport to bottom of visual viewport
    var layoutH = window.innerHeight;
    var sheetBottom = layoutH - vvOffsetTop - vvh;
    s.style.bottom = Math.max(0, sheetBottom) + 'px';
  }

  function onViewportResize() {
    if (viewportFrame) return;
    viewportFrame = requestAnimationFrame(function() {
      viewportFrame = null;
      applyViewportResize();
    });
  }

  function onViewportScroll() {
    onViewportResize();
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportResize, { passive: true });
    window.visualViewport.addEventListener('scroll', onViewportScroll, { passive: true });
  }

  // Fallback: window resize (for browsers without visualViewport)
  window.addEventListener('resize', function() {
    if (!window.visualViewport) onViewportResize();
  }, { passive: true });
})();
// ===== END KEYBOARD HANDLING =====

function buildFreeDeliveryBar(t) {
  if (mode !== 'delivery') return '';

  // Правило: при HappyHour или барной акции в корзине — доставка платная, не показываем
  if (!shouldShowFreeDeliveryProgress()) {
    // Показываем объяснение почему доставки нет
    const reason = isHappyHour()
      ? '⚡ Акция 20% действует — стоимость доставки уточните у менеджера'
      : '🔥 Акционный товар в корзине — стоимость доставки уточните у менеджера';
    return `<div class="free-delivery-bar fdb-notice">
      <div class="fdb-text-wrap">
        <div class="fdb-title" style="color:#888">${reason}</div>
      </div>
    </div>`;
  }

  const r = 18, circ = 2 * Math.PI * r;
  const pct = Math.min(t / FREE_DELIVERY_MIN, 1);
  const offset = circ - pct * circ;
  const isDone = pct >= 1;
  const remain = FREE_DELIVERY_MIN - t;

  if (isDone) {
    return `<div class="free-delivery-bar fdb-done">
      <div class="fdb-ring-wrap">
        <svg width="44" height="44" viewBox="0 0 44 44">
          <circle class="fdb-track" cx="22" cy="22" r="${r}"/>
          <circle class="fdb-progress done" cx="22" cy="22" r="${r}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="0"/>
        </svg>
      </div>
      <div class="fdb-text-wrap">
        <div class="fdb-title">🎉 Бесплатная доставка!</div>
        <div class="fdb-subtitle">Вы набрали на ${t.toLocaleString('ru-RU')} ₸ — доставка бесплатно</div>
      </div>
    </div>`;
  }

  return `<div class="free-delivery-bar">
    <div class="fdb-ring-wrap">
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle class="fdb-track" cx="22" cy="22" r="${r}"/>
        <circle class="fdb-progress" cx="22" cy="22" r="${r}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/>
      </svg>
    </div>
    <div class="fdb-text-wrap">
      <div class="fdb-title">До бесплатной доставки</div>
      <div class="fdb-subtitle">Ещё <strong>${remain.toLocaleString('ru-RU')} ₸</strong> до бесплатной доставки от 20 000 ₸</div>
    </div>
  </div>`;
}

function renderSheet() {
  document.getElementById('sheet-title').textContent = '🛒 Корзина';
  const keys = Object.keys(cart);
  let html='', t=0;
  const hhCart = isHappyHour();
  for(const idStr of keys) {
    const id=+idStr, q=cart[id]; let it; let isMain=false;
    for(const cat of MENU){it=cat.items.find(i=>i.id===id);if(it){isMain=true;break;}}
    if(!it){
      for(const cat of BAR_MENU){it=cat.items.find(i=>i.id===id);if(it)break;}
    }
    if(!it)continue;
    const itemPrice = getItemPrice(it, isMain);
    const sub=itemPrice*q; t+=sub;
    // Метка скидки: ⚡ для кухни в HH, 🔥 для бара в день акции
    const saleMark = (isMain && hhCart) ? ' ⚡' : ((!isMain && it.saleDay === todayDay && it.salePrice) ? ' 🔥' : '');
    const imgUrl = (it.img && it.img.trim()) ? it.img.trim() : IMGS[id];
    html+=`<div class="ci">
      <div class="ci-img">${imgUrl?`<img src="${imgUrl}" alt="${it.name}" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML='<span style=\"font-size:24px;display:flex;align-items:center;justify-content:center;height:100%\">${it.emoji||'🍽️'}</span>'">`:'<span style="font-size:24px;display:flex;align-items:center;justify-content:center;height:100%">'+(it.emoji||'🍽️')+'</span>'}</div>
      <div class="ci-info"><div class="ci-name">${it.name}</div><div class="ci-price">${itemPrice.toLocaleString('ru-RU')} ₸ × ${q} = ${sub.toLocaleString('ru-RU')} ₸${saleMark}</div></div>
      <div class="ci-qty"><button onclick="chg(${id},-1,event)">−</button><span>${q}</span><button onclick="chg(${id},1,event)">+</button></div>
    </div>`;
  }
  if(!keys.length) {
    document.getElementById('sheet-body').innerHTML=`<div class="empty-cart"><div class="ei">🛒</div><p>Корзина пуста. Добавьте что-нибудь!</p></div>`;
    return;
  }
  const totalHtml=`<div class="total-row"><span class="total-label">Итого</span><span class="total-sum">${t.toLocaleString('ru-RU')} ₸</span></div><button class="clear-cart-btn" onclick="clearCart()">🗑️ Очистить корзину</button>${buildFreeDeliveryBar(t)}`;
  const formHtml = `<div class="order-form">
    <div class="form-section">Оформить заказ</div>
      <div class="field"><label>Имя *</label><input type="text" id="fname" placeholder="Ваше имя"></div>
      <div class="field"><label>Телефон *</label>
<div class="phone-wrap">
<span class="phone-prefix">+7</span>
<input type="tel" id="fphone" placeholder="777 123 45 67" maxlength="10" inputmode="numeric">
</div>
</div>
      <div class="field"><label>Адрес доставки</label>
<div class="addr-row">
<input type="text" id="faddr" placeholder="Улица, дом, квартира или геолокация">
<button type="button" class="geo-btn" onclick="getLocation()">📍 Гео</button>
</div></div>
      <div class="field"><label>Комментарий</label><textarea id="fcomment" placeholder="Пожелания к заказу..."></textarea></div>
    <button class="order-btn" onclick="sendOrder()"><span>Оформить доставку</span><span style="font-size:22px">💬</span></button>
  </div>`;
  document.getElementById('sheet-body').innerHTML = html + totalHtml + formHtml;
  setTimeout(()=>{
   ['fname','fphone','faddr','fcomment','ftable'].forEach(id=>{
     const el=document.getElementById(id);
     if(!el) return;
     el.value=sessionStorage.getItem('chechil_'+id)||'';
     el.oninput=()=>sessionStorage.setItem('chechil_'+id,el.value);
   });
  },0);

}



function toast(msg) {
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2000);
}

function scrollToSec(id, btn) {
  document.querySelectorAll('.cat-pill').forEach(p=>p.classList.remove('active'));
  btn.classList.add('active');
  _activeCatIndex = Array.prototype.indexOf.call(btn.parentElement.children, btn);
  const el = document.getElementById('sec-' + id);
  if (!el) return;
  // window.scrollTo не вызывает белую вспышку на iOS Safari в отличие от scrollIntoView
  const header = document.querySelector('.app-header');
  const headerH = header ? header.offsetHeight : 0;
  const top = el.getBoundingClientRect().top + window.scrollY - headerH - 4;
  window.scrollTo({ top: top, behavior: 'smooth' });
}

let _cachedSecs = null;
let _scrollTicking = false;
window.addEventListener('scroll',()=>{
  if(_scrollTicking) return;
  _scrollTicking = true;
  requestAnimationFrame(()=>{
    if(!_cachedSecs) _cachedSecs = Array.from(document.querySelectorAll('.menu-section'));
    const pills=document.querySelectorAll('.cat-pill');
    const y=window.scrollY+120;
    let nextIndex = _activeCatIndex;
    for (let i = 0; i < _cachedSecs.length; i++) {
      const s = _cachedSecs[i];
      if(y>=s.offsetTop&&y<s.offsetTop+s.offsetHeight){
        nextIndex = i;
        break;
      }
    }
    if (nextIndex !== _activeCatIndex && pills[nextIndex]) {
      if (pills[_activeCatIndex]) pills[_activeCatIndex].classList.remove('active');
      pills[nextIndex].classList.add('active');
      if (!USE_LIGHT_IOS_MODE) {
        pills[nextIndex].scrollIntoView({block:'nearest',inline:'center'});
      }
      _activeCatIndex = nextIndex;
    }
    _scrollTicking = false;
  });
},{passive:true});

// ===== PROMO DAYS =====
// JS getDay(): 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu
const PROMOS = {
  1: { cls:'mon', icon:'🥃', name:'Крепкий понедельник', desc:'Спеццены на крепкий алкоголь',  },
  2: { cls:'tue', icon:'🍺', name:'Пивной вторник',      desc:'Пиво за полцены!',                badge:'−50%' },
  3: { cls:'wed', icon:'🍹', name:'Коктейльная среда',   desc:'Спеццены на коктейли',             },
  4: { cls:'thu', icon:'🍷', name:'Винный четверг',      desc:'Спеццены на вино',                },
};

// ===== HAPPY HOURS =====
function isHappyHour() {
  const now = new Date();
  const h = now.getHours();
  return h >= 13 && h < 18;
}

// ===== CENTRAL PRICE LOGIC =====
// Правила:
// 1. Кухня в HappyHour (13-18) → −20%, независимо от дня
// 2. Бар в день акции → акционная цена, независимо от HappyHour
// 3. Акции НЕ пересекаются: если товар попал под HH (кухня), барные скидки на него не влияют
// 4. Бесплатная доставка НЕ даётся если:
//    - идут HappyHour (скидка 20% на кухню)
//    - ИЛИ в корзине есть барный товар по акции дня

function getItemPrice(it, isMainMenu) {
  const hh = isHappyHour();
  if (isMainMenu) {
    // Кухня: HH даёт −20%
    return hh ? Math.round(it.price * 0.8) : it.price;
  } else {
    // Бар: только акция дня, HH не влияет
    return (it.saleDay === todayDay && it.salePrice) ? it.salePrice : it.price;
  }
}

function cartHasBarPromo() {
  // Есть ли в корзине хоть один барный товар по акции дня
  for (const idStr of Object.keys(cart)) {
    const id = +idStr;
    for (const cat of BAR_MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it && it.saleDay === todayDay && it.salePrice) return true;
    }
  }
  return false;
}

function isFreeDeliveryAvailable(cartTotal) {
  // Бесплатная доставка недоступна если:
  // - идёт HappyHour (скидка 20% на кухню)
  // - ИЛИ в корзине акционный барный товар
  if (isHappyHour()) return false;
  if (cartHasBarPromo()) return false;
  return cartTotal >= FREE_DELIVERY_MIN;
}

function shouldShowFreeDeliveryProgress() {
  // Показывать прогресс только когда доставка потенциально возможна
  if (isHappyHour()) return false;
  if (cartHasBarPromo()) return false;
  return true;
}
// ===== END CENTRAL PRICE LOGIC =====

function initHappyHoursBanner() {
  const banner = document.getElementById('happy-hours-banner');
  if (!banner) return;
  if (isHappyHour()) {
    banner.classList.add('active');
  } else {
    banner.classList.remove('active');
  }
}
// ===== END HAPPY HOURS =====

const BAR_MENU_DEFAULT = [
  { id:"razliv", name:"Пиво разливное", emoji:"🍺", promoDay:2, items:[
    { id:620, name:"Чегулевское 0.4л", volume:"0.4 л", price:694, saleDay:2, salePrice:450 },
    { id:621, name:"Жатецкий Гусь 0.3л", desc:"Лёгкое, светлое", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:622, name:"Жатецкий Гусь 0.5л", desc:"Лёгкое, светлое", volume:"0.5 л", price:1194, saleDay:2, salePrice:700 },
    { id:623, name:"Bavaria 0.3л", volume:"0.3 л", price:1094, saleDay:2, salePrice:550 },
    { id:624, name:"Bavaria 0.5л", volume:"0.5 л", price:1794, saleDay:2, salePrice:1100 },
    { id:625, name:"Bremen 0.3л", volume:"0.3 л", price:694, saleDay:2, salePrice:350 },
    { id:626, name:"Bremen 0.5л", volume:"0.5 л", price:1094, saleDay:2, salePrice:700 },
    { id:627, name:"Немецкое 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:628, name:"Немецкое 0.5л", volume:"0.5 л", price:1194, saleDay:2, salePrice:800 },
    { id:629, name:"Carlsberg 0.3л", volume:"0.3 л", price:1194, saleDay:2, salePrice:600 },
    { id:630, name:"Carlsberg 0.5л", volume:"0.5 л", price:1794, saleDay:2, salePrice:1400 },
    { id:631, name:"Kronenbourg 0.3л", volume:"0.3 л", price:1294, saleDay:2, salePrice:650 },
    { id:632, name:"Kronenbourg 0.5л", volume:"0.5 л", price:1994, saleDay:2, salePrice:1300 },
    { id:633, name:"Козел Тёмное 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:634, name:"Козел Тёмное 0.5л", volume:"0.5 л", price:1294, saleDay:2, salePrice:800 },
    { id:635, name:"Жигули Барное 0.3л", volume:"0.3 л", price:794, saleDay:2, salePrice:400 },
    { id:636, name:"Жигули Барное 0.5л", volume:"0.5 л", price:1294, saleDay:2, salePrice:800 },
    { id:637, name:"Krusovice 0.3л", volume:"0.3 л", price:1094, saleDay:2, salePrice:550 },
    { id:638, name:"Krusovice 0.5л", volume:"0.5 л", price:1894, saleDay:2, salePrice:1200 },
    { id:639, name:"Чегулевское 1.6л", volume:"1.6 л", price:2294, saleDay:2, salePrice:1147 },
    { id:640, name:"Жатецкий Гусь 1.6л", volume:"1.6 л", price:3494, saleDay:2, salePrice:1747 },
    { id:641, name:"Bavaria 1.6л", volume:"1.6 л", price:5294, saleDay:2, salePrice:2647 },
    { id:642, name:"Чегулевское 3л", desc:"Башня", volume:"3 л", price:3994, saleDay:2, salePrice:1997 },
    { id:643, name:"Жатецкий Гусь 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:644, name:"Bavaria 3л", desc:"Башня", volume:"3 л", price:9494, saleDay:2, salePrice:4747 },
    { id:645, name:"Bremen 3л", desc:"Башня", volume:"3 л", price:5994, saleDay:2, salePrice:2997 },
    { id:646, name:"Немецкое 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:647, name:"Carlsberg 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
    { id:648, name:"Kronenbourg 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
    { id:649, name:"Козел Тёмное 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:650, name:"Жигули Барное 3л", desc:"Башня", volume:"3 л", price:6494, saleDay:2, salePrice:3247 },
    { id:651, name:"Krusovice 3л", desc:"Башня", volume:"3 л", price:9994, saleDay:2, salePrice:4997 },
  ]},
  { id:"fasov", name:"Пиво бутылочное", emoji:"🍾", promoDay:2, items:[
    { id:660, name:"Bud", volume:"0.44 л", price:1994, saleDay:2, salePrice:997 },
    { id:661, name:"Heineken", volume:"0.5 л", price:1994, saleDay:2, salePrice:997 },
    { id:662, name:"Miller", volume:"0.33 л", price:1694, saleDay:2, salePrice:847 },
    { id:663, name:"London Pride", volume:"0.5 л", price:3794, saleDay:2, salePrice:1897 },
    { id:664, name:"McCallums Stout 4.1%", volume:"0.44 л", price:3794, saleDay:2, salePrice:1897 },
    { id:665, name:"Prazacka Charm", desc:"Светлое, нефильтрованное", volume:"0.5 л", price:3394, saleDay:2, salePrice:1697 },
    { id:666, name:"Staropramen Non-Alcoholic", desc:"Безалкогольное", volume:"0.33 л", price:2594, saleDay:2, salePrice:1297 },
    { id:667, name:"Балтика 0", desc:"Светлое безалкогольное", volume:"0.45 л", price:1294, saleDay:2, salePrice:647 },
    { id:668, name:"Жатецкий Гусь 0", desc:"Безалкогольное", volume:"0.43 л", price:1294, saleDay:2, salePrice:647 },
  ]},
  { id:"viski", name:"Виски", emoji:"🥃", promoDay:1, items:[
    { id:700, name:"The Glenlivet 12 YO", volume:"50 мл", price:4994, saleDay:1, salePrice:4200 },
    { id:701, name:"The Glenlivet Founder's Reserve", volume:"50 мл", price:4294, saleDay:1, salePrice:3500 },
    { id:702, name:"Glenfiddich 12 YO", volume:"50 мл", price:4994, saleDay:1, salePrice:4200 },
    { id:703, name:"Chivas Regal 18 YO", volume:"50 мл", price:5694, saleDay:1, salePrice:5000 },
    { id:704, name:"Chivas Regal 15 YO", volume:"50 мл", price:4494, saleDay:1, salePrice:3800 },
    { id:705, name:"Chivas Regal 12 YO", volume:"50 мл", price:3494, saleDay:1, salePrice:2500 },
    { id:706, name:"Monkey Shoulder", volume:"50 мл", price:3594, saleDay:1, salePrice:3000 },
    { id:707, name:"Johnnie Walker Black Label 12 YO", volume:"50 мл", price:2994, saleDay:1, salePrice:2500 },
    { id:708, name:"Johnnie Walker Red Label", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:709, name:"Jack Daniels Old No.7", volume:"50 мл", price:2994, saleDay:1, salePrice:2300 },
    { id:710, name:"Jack Daniels Honey / Apple", volume:"50 мл", price:3094, saleDay:1, salePrice:2400 },
    { id:711, name:"Jameson Black Barrel", volume:"50 мл", price:3294, saleDay:1, salePrice:2600 },
    { id:712, name:"Jameson Crested", volume:"50 мл", price:3094, saleDay:1, salePrice:2300 },
    { id:713, name:"Jameson IPA Edition", volume:"50 мл", price:2794, saleDay:1, salePrice:2100 },
    { id:714, name:"Jameson Stout Edition", volume:"50 мл", price:2794, saleDay:1, salePrice:2100 },
    { id:715, name:"Jameson Orange", volume:"50 мл", price:2694, saleDay:1, salePrice:2000 },
    { id:716, name:"Jameson Cold Brew", volume:"50 мл", price:2694, saleDay:1, salePrice:2000 },
    { id:717, name:"Jameson Irish Whiskey", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:718, name:"Tullamore D.E.W Original", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:719, name:"Tullamore D.E.W Honey", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:720, name:"Kilbeggan", volume:"50 мл", price:2594, saleDay:1, salePrice:1900 },
    { id:721, name:"Ballantines 7 YO", volume:"50 мл", price:2094, saleDay:1, salePrice:1600 },
    { id:722, name:"Ballantines Finest", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:723, name:"Dewars Caribbean / Japanese / Portuguese 8YO", volume:"50 мл", price:2094, saleDay:1, salePrice:1500 },
    { id:724, name:"Dewars White Label", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:725, name:"Jim Beam White", volume:"50 мл", price:2294, saleDay:1, salePrice:1700 },
    { id:726, name:"Jim Beam Black Cherry / Apple / Honey", volume:"50 мл", price:2394, saleDay:1, salePrice:1800 },
    { id:727, name:"Grants Triple Wood / Summer Orange", volume:"50 мл", price:1894, saleDay:1, salePrice:1400 },
    { id:728, name:"William Lawsons Spiced", volume:"50 мл", price:1594, saleDay:1, salePrice:1000 },
    { id:729, name:"William Lawsons", volume:"50 мл", price:1394, saleDay:1, salePrice:1000 },
    { id:730, name:"McClain", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:731, name:"Clan McGregor", volume:"50 мл", price:1494, saleDay:1, salePrice:1000 },
  ]},
  { id:"krepkoe", name:"Крепкие напитки", emoji:"🥃", promoDay:1, items:[
    { id:740, name:"Jacques Senaux Green 70%", desc:"Абсент", volume:"50 мл", price:2794, saleDay:1, salePrice:2200 },
    { id:741, name:"Patron REPOSADO", desc:"Текила", volume:"50 мл", price:2994, saleDay:1, salePrice:2600 },
    { id:742, name:"Patron SILVER", desc:"Текила", volume:"50 мл", price:2794, saleDay:1, salePrice:2300 },
    { id:743, name:"San Jose Gold", desc:"Текила", volume:"50 мл", price:2194, saleDay:1, salePrice:1800 },
    { id:744, name:"San Jose Silver", desc:"Текила", volume:"50 мл", price:2194, saleDay:1, salePrice:1800 },
    { id:745, name:"Olmeca Gold", desc:"Текила", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:746, name:"Olmeca Silver", desc:"Текила", volume:"50 мл", price:1894, saleDay:1, salePrice:1400 },
    { id:747, name:"Havana Club 7YO", desc:"Ром", volume:"50 мл", price:2494, saleDay:1, salePrice:1800 },
    { id:748, name:"Havana Club 3YO", desc:"Ром", volume:"50 мл", price:1394, saleDay:1, salePrice:1100 },
    { id:749, name:"Havana Club Cuban Spiced", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:750, name:"Havana Club Especial", desc:"Ром", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:751, name:"Captain Morgan Dark", desc:"Ром", volume:"50 мл", price:1894, saleDay:1, salePrice:1500 },
    { id:752, name:"Captain Morgan White", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:753, name:"Captain Morgan Spiced Gold", desc:"Ром", volume:"50 мл", price:1794, saleDay:1, salePrice:1400 },
    { id:754, name:"Bacardi Reserva 8YO", desc:"Ром", volume:"50 мл", price:2094, saleDay:1, salePrice:1600 },
    { id:755, name:"Bacardi Carta Blanco / Carta Negra / Spiced", desc:"Ром", volume:"50 мл", price:1594, saleDay:1, salePrice:1100 },
    { id:756, name:"Bacardi Oakheart", desc:"Ром", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:757, name:"Monkey 47", desc:"Джин", volume:"50 мл", price:4594, saleDay:1, salePrice:4000 },
    { id:758, name:"Bombay", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:759, name:"Gordons Premium Pink", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:760, name:"Gordons London Dry Gin", desc:"Джин", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:761, name:"Beefeater", desc:"Джин", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:762, name:"Beefeater Pink / Strawberry / Blood Orange", desc:"Джин", volume:"50 мл", price:1694, saleDay:1, salePrice:1200 },
    { id:763, name:"Martell VS GB", desc:"Коньяк", volume:"50 мл", price:3494, saleDay:1, salePrice:2800 },
    { id:764, name:"Арарат Akhtamar 10 YO", desc:"Бренди", volume:"50 мл", price:2894, saleDay:1, salePrice:2400 },
    { id:765, name:"Арарат Ани 7 YO", desc:"Бренди", volume:"50 мл", price:2494, saleDay:1, salePrice:2000 },
    { id:766, name:"Арарат Apricot / Cherry / Coffee", desc:"Бренди", volume:"50 мл", price:1994, saleDay:1, salePrice:1500 },
    { id:767, name:"Арарат *****", desc:"Бренди", volume:"50 мл", price:1794, saleDay:1, salePrice:1300 },
    { id:768, name:"Legend of Armenia 5 YO", desc:"Бренди", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:769, name:"Казахстан Global Wine *****", desc:"Бренди", volume:"50 мл", price:1494, saleDay:1, salePrice:1100 },
    { id:770, name:"Казахстан Global Wine ***", desc:"Бренди", volume:"50 мл", price:1094, saleDay:1, salePrice:800 },
  ]},
  { id:"vodka", name:"Водка", emoji:"🥃", promoDay:1, items:[
    { id:780, name:"Reyka", volume:"50 мл", price:2894, saleDay:1, salePrice:2315 },
    { id:781, name:"Absolut Elyx", volume:"50 мл", price:2794, saleDay:1, salePrice:2235 },
    { id:782, name:"Grey Goose", volume:"50 мл", price:2594, saleDay:1, salePrice:2075 },
    { id:783, name:"Tito's Handmade", volume:"50 мл", price:2794, saleDay:1, salePrice:2235 },
    { id:784, name:"Smirnoff No.21", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:785, name:"Finlandia", volume:"50 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:786, name:"Absolut ассорти", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:787, name:"Absolut Blue", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:788, name:"Русский Стандарт Оригинал", volume:"50 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:789, name:"Nemiroff De Luxe", volume:"50 мл", price:1694, saleDay:1, salePrice:1355 },
    { id:790, name:"Nemiroff Delicat", volume:"50 мл", price:1394, saleDay:1, salePrice:1115 },
    { id:791, name:"Tchaikovsky", volume:"50 мл", price:1494, saleDay:1, salePrice:1195 },
    { id:792, name:"Godunoff Black Edition", volume:"50 мл", price:1194, saleDay:1, salePrice:955 },
    { id:793, name:"Godunoff Platinum", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:794, name:"Kyzylzhar Legend of Kazakhstan", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:795, name:"Romanov", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:796, name:"Бульбаш", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:797, name:"Зелёная Марка", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:798, name:"Талка", volume:"50 мл", price:1094, saleDay:1, salePrice:875 },
    { id:799, name:"Morosha Sinevir", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:800, name:"Хортица", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:801, name:"Серебрянка", volume:"50 мл", price:994, saleDay:1, salePrice:795 },
    { id:802, name:"Qazaq Aragy", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
    { id:803, name:"Khan The Conqueror Legend", volume:"50 мл", price:894, saleDay:1, salePrice:715 },
  ]},
  { id:"likery", name:"Ликёры & Вермуты", emoji:"🍸", promoDay:1, items:[
    { id:810, name:"Jagermeister Ice Cold Shot -18", volume:"50 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:811, name:"Martini Fiero", volume:"100 мл", price:1994, saleDay:1, salePrice:1595 },
    { id:812, name:"Martini Bianco / Rosso / Extra Dry", volume:"100 мл", price:1794, saleDay:1, salePrice:1435 },
    { id:813, name:"Martini Reserva Bitter", volume:"100 мл", price:2294, saleDay:1, salePrice:1835 },
    { id:814, name:"Kahlua", volume:"50 мл", price:2394, saleDay:1, salePrice:1915 },
    { id:815, name:"Baileys Irish Cream", volume:"50 мл", price:2494, saleDay:1, salePrice:1995 },
  ]},
  { id:"kokteyli", name:"Коктейли", emoji:"🍹", promoDay:3, items:[
    { id:820, name:"CHE SHOT (6 шотов)", price:3494, saleDay:3, salePrice:3000 },
    { id:821, name:"Long Island Electric", price:3494, saleDay:3, salePrice:3000 },
    { id:822, name:"Long Island Iced Tea", price:3494, saleDay:3, salePrice:3000 },
    { id:823, name:"Negroni", price:3494, saleDay:3, salePrice:3000 },
    { id:824, name:"Tequila Sunrise", price:3494, saleDay:3, salePrice:3000 },
    { id:825, name:"Aperol Spritz", price:3494, saleDay:3, salePrice:3000 },
    { id:826, name:"Margarita", price:3294, saleDay:3, salePrice:2800 },
    { id:827, name:"B-53", price:3194, saleDay:3, salePrice:2600 },
    { id:828, name:"B-52", price:2994, saleDay:3, salePrice:2400 },
    { id:829, name:"Hiroshima", price:2994, saleDay:3, salePrice:2400 },
    { id:830, name:"Chilling Touch", price:2794, saleDay:3, salePrice:2200 },
    { id:831, name:"Piña Colada", price:2694, saleDay:3, salePrice:2200 },
    { id:832, name:"Mojito", price:2594, saleDay:3, salePrice:2000 },
    { id:833, name:"Белый Русский", price:2594, saleDay:3, salePrice:2000 },
    { id:834, name:"Чёрный Русский", price:2594, saleDay:3, salePrice:2000 },
    { id:835, name:"Куба Либре", price:2494, saleDay:3, salePrice:2000 },
    { id:836, name:"Голубая Лагуна", price:2294, saleDay:3, salePrice:2000 },
    { id:837, name:"Джин-тоник", price:2894, saleDay:3, salePrice:2200 },
    { id:838, name:"Мохито б/а", desc:"Безалкогольный", volume:"300 мл", price:1494, saleDay:3, salePrice:1195 },
    { id:839, name:"Клубника-Лайм б/а", desc:"Безалкогольный", volume:"300 мл", price:1794, saleDay:3, salePrice:1435 },
    { id:840, name:"Мандарин б/а", desc:"Безалкогольный", volume:"300 мл", price:1694, saleDay:3, salePrice:1355 },
    { id:841, name:"Лимонад Мохито", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:842, name:"Лимонад Ягодный", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:843, name:"Лимонад Цитрусовый", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:844, name:"Лимонад Киви-ананас", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:845, name:"Лимонад Клубника-маракуйя", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:846, name:"Лимонад Блю Кюрасао", volume:"400 мл", price:2494, saleDay:3, salePrice:1995 },
    { id:847, name:"Молочный коктейль Клубничный", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:848, name:"Молочный коктейль Банановый", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:849, name:"Молочный коктейль Шоколадный", volume:"400 мл", price:2594, saleDay:3, salePrice:2075 },
    { id:850, name:"Морс Шиповник / Смородина / Облепиха", volume:"400 мл", price:2294, saleDay:3, salePrice:1835 },
  ]},
  { id:"igristye", name:"Игристые вина", emoji:"🥂", promoDay:4, items:[
    { id:860, name:"Gancia Asti DOCG", desc:"Италия, сладкое", volume:"0.75 л", price:19994, saleDay:4, salePrice:16000 },
    { id:861, name:"Serena Prosseco Extra Dry", desc:"Финляндия, сухое", volume:"0.75 л", price:19994, saleDay:4, salePrice:16000 },
    { id:862, name:"Serena Gran Cuvee 1881", desc:"Финляндия, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:863, name:"Martini Asti D.O.C", desc:"Италия, сладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:864, name:"Martini Prosseco D.O.C", desc:"Италия, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:865, name:"Villa Cardini Lambrusco", desc:"Италия, сладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:866, name:"Lambrusco Del Emilia", desc:"Италия, красное/белое/розовое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:867, name:"Nua Spumante Moscato", desc:"Италия, сладкое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:868, name:"Fiorelli Bianco / Spritz", desc:"Италия, сладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:8000 },
  ]},
  { id:"belvino", name:"Белые вина", emoji:"🍷", promoDay:4, items:[
    { id:870, name:"Sun Gate Chardonnay", desc:"США, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:871, name:"Loire Properites 360 Sauvignon Blanc", desc:"Франция, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:872, name:"Le Sweet Filou", desc:"Франция, полусладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:873, name:"El Chivo Sauvignon Blanc", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:874, name:"Just Pinot Grigio", desc:"Испания, сухое", volume:"0.75 л", price:13994, saleDay:4, salePrice:11000 },
    { id:875, name:"El Sanches Blanco", desc:"Испания, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:876, name:"Piccola Nostra", desc:"Италия, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
  ]},
  { id:"krasvino", name:"Красные вина", emoji:"🍷", promoDay:4, items:[
    { id:880, name:"Sun Gate Zinfandel", desc:"США, сухое", volume:"0.75 л", price:16994, saleDay:4, salePrice:14000 },
    { id:881, name:"Le Sweet Filou", desc:"Франция, полусладкое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:882, name:"El Chivo Merlot", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:883, name:"El Chivo Cabernet Sauvignon", desc:"Чили, сухое", volume:"0.75 л", price:14994, saleDay:4, salePrice:12000 },
    { id:884, name:"Just Cabernet Sauvignon", desc:"Испания, сухое", volume:"0.75 л", price:12994, saleDay:4, salePrice:11000 },
    { id:885, name:"El Sanches Tinto", desc:"Испания, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:886, name:"Piccola Nostra", desc:"Италия, полусладкое", volume:"0.75 л", price:9994, saleDay:4, salePrice:7000 },
    { id:887, name:"Киндзмараули", desc:"Грузия, красное полусладкое", volume:"0.75 л", price:15994, saleDay:4, salePrice:13000 },
    { id:888, name:"Цинандали", desc:"Грузия, белое полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:889, name:"Алазанская долина", desc:"Грузия, красное полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:890, name:"Алазанская долина белое", desc:"Грузия, белое полусладкое", volume:"0.75 л", price:12994, saleDay:4, salePrice:10000 },
    { id:891, name:"Just Pinot Grigio Rose", desc:"Испания, сухое розовое", volume:"0.75 л", price:12994, saleDay:4, salePrice:11000 },
    { id:892, name:"Castillo Lagomar", desc:"Красное / белое по бокалу", volume:"150 мл", price:1694, saleDay:4, salePrice:1355 },
    { id:893, name:"Домашнее вино", desc:"Красное / белое по бокалу", volume:"150 мл", price:1294, saleDay:4, salePrice:1035 },
  ]},
  { id:"kafe", name:"Кофе & Чай", emoji:"☕", promoDay:null, items:[
    { id:900, name:"Американо", volume:"210 мл", price:794 },
    { id:901, name:"Эспрессо", volume:"20 мл", price:794 },
    { id:902, name:"Капучино", volume:"330 мл", price:1294 },
    { id:903, name:"Латте", volume:"330 мл", price:1294 },
    { id:910, name:"Ташкентский чай", desc:"Чёрный чай с травами и специями", volume:"500 мл", price:1694 },
    { id:911, name:"Марокканский чай", desc:"Мятный чай", volume:"500 мл", price:1694 },
    { id:912, name:"Облепиха с мандарином", volume:"500 мл", price:1694 },
    { id:913, name:"Чай киви-лайм", volume:"500 мл", price:1694 },
    { id:914, name:"Имбирный с лимоном", volume:"500 мл", price:1694 },
    { id:915, name:"Клубника-смородина", volume:"500 мл", price:1694 },
    { id:916, name:"Чёрный чай", volume:"500 мл", price:1094 },
    { id:917, name:"Зелёный чай", volume:"500 мл", price:1094 },
  ]},
  { id:"bezalko", name:"Безалкогольные", emoji:"🧃", promoDay:null, items:[
    { id:950, name:"Coca Cola / Sprite / Fanta", volume:"1 л", price:1194 },
    { id:951, name:"Coca Cola / Sprite бутылка", volume:"0.25 л", price:794 },
    { id:952, name:"Bon Aqua", volume:"1 л", price:794 },
    { id:953, name:"Schweppes банка", volume:"0.44 л", price:1094 },
    { id:954, name:"Gorilla энергетик", volume:"0.25 л", price:1294 },
    { id:955, name:"Nabeghlavi минеральная", volume:"0.5 л", price:1694 },
    { id:956, name:"Tassay питьевая", volume:"0.5 л", price:1794 },
    { id:957, name:"Соки Piko", desc:"Яблоко / Апельсин / Томат / Вишня / Ананас", volume:"1 л", price:1694 },
  ]},
];

// === CMS INTEGRATION (part 2 of 2) ===
// Применяем барное меню из CMS, если оно есть
const BAR_MENU = _cms.bar || BAR_MENU_DEFAULT;
// === END CMS INTEGRATION ===

// ===== TODAY'S PROMO =====
let todayDay = new Date().getDay(); // 0=Sun,1=Mon,2=Tue,3=Wed,4=Thu
let todayPromo = PROMOS[todayDay];

function initPromoStrip() {
  if (!todayPromo) return;
  const strip = document.getElementById('promo-strip');
  if (strip) {
    strip.classList.remove('hidden');
    document.getElementById('aps-icon').textContent = todayPromo.icon;
    document.getElementById('aps-text').textContent = todayPromo.name + ' — ' + todayPromo.desc;
  }
}

function scrollToBar() {
  let targetId = '';

  switch (todayDay) {
    case 1:
      targetId = 'sec-krepkoe';
      break;
    case 2:
      targetId = 'sec-razliv';
      break;
    case 3:
      targetId = 'sec-kokteyli';
      break;
    case 4:
      targetId = 'sec-igristye';
      break;
    default:
      targetId = 'sec-krepkoe';
  }

  const el = document.getElementById(targetId);
  if (el) {
    el.scrollIntoView({ behavior: USE_LIGHT_IOS_MODE ? 'auto' : 'smooth', block: 'start' });
  }
}

// ===== BAR CARD =====
function barCard(it) {
  const onSale = it.saleDay === todayDay && it.salePrice;
  const emoji = it.emoji || '🍹';
  const imgUrl = (it.img && it.img.trim()) ? it.img.trim() : IMGS[it.id];
  const safeName = it.name.replace(/'/g, "&#39;");
  const fallbackIcon = it.volume && it.volume.includes('л') && parseFloat(it.volume) >= 0.5 ? '🍾' : emoji;
  const imgHtml = buildMenuImg(imgUrl, safeName, it.id);
  
  const priceHtml = onSale
    ? `<div>
        <span class="price-old">${it.price.toLocaleString('ru-RU')} ₸</span>
        <span class="price-sale">${it.salePrice.toLocaleString('ru-RU')} ₸ <span class="sale-fire">🔥</span></span>
        ${it.volume ? `<div class="card-wt">${it.volume}</div>` : ''}
      </div>`
    : `<div>
        <div class="card-price">${it.price.toLocaleString('ru-RU')}<span>₸</span></div>
        ${it.volume ? `<div class="card-wt">${it.volume}</div>` : ''}
      </div>`;
  
  const inCart = cart[it.id] || 0;
  const btn = inCart > 0
    ? `<div class="qty-ctrl" id="qc-${it.id}"><button onclick="chg(${it.id},-1,event)">−</button><span id="qn-${it.id}">${inCart}</span><button onclick="chg(${it.id},1,event)">+</button></div>`
    : `<button class="add-btn" id="ab-${it.id}" onclick="add(${it.id},event)">+</button>`;
  
  return `<div class="menu-card" id="card-${it.id}" style="position:relative">
    ${onSale ? '<div class="sale-tag">СКИДКА</div>' : ''}
    <div class="card-img" style="background:#1a1a1a;font-size:38px;display:flex;align-items:center;justify-content:center;color:#fecc00">
      ${imgHtml}<span class="fallback" style="display:${imgUrl?'none':'flex'}">${fallbackIcon}</span>
    </div>
    <div class="card-body">
      <div>
        <div class="card-name">${it.name}</div>
        ${it.desc ? `<div class="card-desc">${it.desc}</div>` : ''}
      </div>
      <div class="card-bottom">
        ${priceHtml}
        ${btn}
      </div>
    </div>
  </div>`;
}


async function getLocation(){
 if(!navigator.geolocation){toast('Геолокация не поддерживается');return;}
 navigator.geolocation.getCurrentPosition(async function(pos){
   const lat=pos.coords.latitude.toFixed(6);
   const lon=pos.coords.longitude.toFixed(6);
   try{
      const res=await fetch('https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat='+lat+'&lon='+lon);
      const data=await res.json();
      const address=data.display_name || ('https://maps.google.com/?q='+lat+','+lon);
      document.getElementById('faddr').value=address;
      toast('Адрес определён');
   }catch(e){
      document.getElementById('faddr').value='https://maps.google.com/?q='+lat+','+lon;
      toast('Получены координаты');
   }
 },function(err){
   toast('Ошибка геолокации: '+(err.message||'неизвестно'));
 },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
}


function sendOrder() {
  const fname = document.getElementById('fname')?.value?.trim();
  const fphone = document.getElementById('fphone')?.value?.trim();
  const faddr = document.getElementById('faddr')?.value?.trim();
  const ftable = document.getElementById('ftable')?.value?.trim();
  const fcomment = document.getElementById('fcomment')?.value?.trim();
  if (!fname || !fphone) { toast('Укажите имя и телефон'); return; }
  const phoneDigits=(fphone||'').replace(/\D/g,'');
  if(!/^\d{10,11}$/.test(phoneDigits)){ toast('Введите корректный номер телефона'); return; }
  let lines = ['🌟 *ЗАКАЗ CHECHIL*\n'];
  lines.push('📋 *Тип:* Доставка');
  if (fname) lines.push(`👤 *Имя:* ${fname}`);
  if (fphone) lines.push(`📱 *Телефон:* ${fphone}`);
  if (faddr) lines.push(`📍 *Адрес:* ${faddr}`);
  if (ftable) lines.push(`🪑 *Стол:* ${ftable}`);
  const hhOrder = isHappyHour();
  const hasBarPromo = cartHasBarPromo();
  if (hhOrder) lines.push('⚡ *Счастливые часы: скидка 20% на основное меню*');
  if (hasBarPromo) lines.push('🔥 *В заказе акционный товар бара*');
  // Доставка
  const orderTotal = Object.entries(cart).reduce((sum, [idStr, q]) => {
    const id = +idStr;
    let it = null; let isMain = false;
    for (const cat of MENU) { it = cat.items.find(i => i.id === id); if (it) { isMain = true; break; } }
    if (!it) for (const cat of BAR_MENU) { it = cat.items.find(i => i.id === id); if (it) break; }
    return it ? sum + getItemPrice(it, isMain) * q : sum;
  }, 0);
  if (hhOrder || hasBarPromo) {
    lines.push('🚗 *Доставка:* уточнит менеджер');
  } else if (orderTotal >= FREE_DELIVERY_MIN) {
    lines.push('🚗 *Доставка: БЕСПЛАТНО* 🎉');
  }
  lines.push('\n🍽️ *Состав заказа:*');
  let t = 0;
  for (const [idStr, q] of Object.entries(cart)) {
    const id = +idStr; let it = null; let isMain = false;
    for (const cat of MENU) { it = cat.items.find(i => i.id === id); if (it) { isMain = true; break; } }
    if (!it) for (const cat of BAR_MENU) { it = cat.items.find(i => i.id === id); if (it) break; }
    if (!it) continue;
    const p = getItemPrice(it, isMain);
    const sub = p * q; t += sub;
    const saleMark = (isMain && hhOrder) ? ' ⚡' : ((!isMain && it.saleDay === todayDay && it.salePrice) ? ' 🔥' : '');
    lines.push(`• ${it.name}${it.volume ? ' (' + it.volume + ')' : ''} × ${q} = ${sub.toLocaleString('ru-RU')} ₸${saleMark}`);
  }
  lines.push(`\n💰 *Итого: ${t.toLocaleString('ru-RU')} ₸*`);
  if (fcomment) lines.push(`\n💬 *Комментарий:* ${fcomment}`);
  const text = lines.join('\n');

  // ===== TELEGRAM УВЕДОМЛЕНИЕ =====
  const TG_TOKEN = '8881119666:AAHOLdxrJ5lnggZvepSrGb2_6wYk4hOqNyM';
  const TG_CHAT  = '845239408';
  const tgText   = lines.join('\n').replace(/\*/g, ''); // убираем markdown для TG
  fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TG_CHAT,
      text: tgText,
      parse_mode: 'HTML'
    })
  }).catch(() => {}); // тихая ошибка — WhatsApp всё равно откроется
  // ===== END TELEGRAM =====

  const waNumber = '77774757744';
  window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(text.replace(/\\n/g, '\n'))}`, '_blank');
}


// ===== TEST HELPER =====
function testPromo(day) {
  todayDay = (day === 0) ? new Date().getDay() : day;
  todayPromo = PROMOS[todayDay];
  const names = {1:'🥃 Понедельник', 2:'🍺 Вторник', 3:'🍹 Среда', 4:'🍷 Четверг', 5:'Пятница', 6:'Суббота', 0:'Воскресенье'};
  console.log('%c ТЕСТ: ' + (names[todayDay] || todayDay), 'background:#fecc00;color:#000;padding:4px 8px;border-radius:4px;font-weight:bold');
  document.getElementById('menu-content').innerHTML = '';
  buildCats();
  buildMenu();
  initPromoStrip();
  initHappyHoursBanner();
}

// Тест счастливых часов прямо из консоли
// testHappyHours(true)  — включить скидку 20%
// testHappyHours(false) — выключить
// testHappyHours()      — вернуть реальное время
let _hhOverride = null;
const _isHappyHourReal = isHappyHour;
function isHappyHour() {
  if (_hhOverride !== null) return _hhOverride;
  const now = new Date();
  const h = now.getHours();
  return h >= 13 && h < 18;
}
function testHappyHours(state) {
  if (state === undefined) {
    _hhOverride = null;
    console.log('%c ⚡ Счастливые часы: РЕАЛЬНОЕ ВРЕМЯ (' + (isHappyHour() ? 'АКТИВНЫ' : 'не активны') + ')', 'background:#111;color:#fecc00;padding:4px 8px;border-radius:4px;font-weight:bold');
  } else {
    _hhOverride = !!state;
    console.log('%c ⚡ Счастливые часы: ' + (_hhOverride ? 'ВКЛЮЧЕНЫ (скидка 20%)' : 'ВЫКЛЮЧЕНЫ'), 'background:' + (_hhOverride ? '#fecc00' : '#333') + ';color:' + (_hhOverride ? '#000' : '#fecc00') + ';padding:4px 8px;border-radius:4px;font-weight:bold');
  }
  document.getElementById('menu-content').innerHTML = '';
  buildCats();
  buildMenu();
  initHappyHoursBanner();
}

// ===== LIGHTBOX =====
function openLightbox(src, name) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const nm = document.getElementById('lb-name');
  img.src = src;
  nm.textContent = name || '';
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeLightbox();
});

// ===== CLEAR CART =====
function clearCart() {
  if (!Object.keys(cart).length) return;
  cart = {};
  updateUI();
  renderSheet();
  // Refresh all card controls
  document.querySelectorAll('.qty-ctrl').forEach(el => {
    const id = +el.id.replace('qc-','');
    refreshCard(id);
  });
  toast('Корзина очищена');
}


// ===== DYNAMIC PRODUCT IMAGE LOADER (Wikipedia API) =====
const WIKI_MAP = {
  // Виски
  700: "The Glenlivet",       701: "The Glenlivet",
  702: "Glenfiddich",         703: "Chivas Regal",
  704: "Chivas Regal",        705: "Chivas Regal",
  706: "Monkey Shoulder",     707: "Johnnie Walker",
  708: "Johnnie Walker",      709: "Jack Daniel's",
  710: "Jack Daniel's",       711: "Jameson whiskey",
  712: "Jameson whiskey",     713: "Jameson whiskey",
  714: "Jameson whiskey",     715: "Jameson whiskey",
  716: "Jameson whiskey",     717: "Jameson whiskey",
  718: "Tullamore D.E.W.",    719: "Tullamore D.E.W.",
  720: "Kilbeggan",           721: "Ballantine's",
  722: "Ballantine's",        723: "Dewar's",
  724: "Dewar's",             725: "Jim Beam",
  726: "Jim Beam",            727: "Grant's whisky",
  728: "William Lawson's",    729: "William Lawson's",
  730: "William Lawson's",    731: "Clan McGregor whisky",
  // Крепкие
  740: "Absinthe",            741: "Patrón (tequila)",
  742: "Patrón (tequila)",    743: "Jose Cuervo",
  744: "Jose Cuervo",         745: "Olmeca Tequila",
  746: "Olmeca Tequila",      747: "Havana Club",
  748: "Havana Club",         749: "Havana Club",
  750: "Havana Club",         751: "Captain Morgan",
  752: "Captain Morgan",      753: "Captain Morgan",
  754: "Bacardi",             755: "Bacardi",
  756: "Bacardi",             757: "Monkey 47",
  758: "Bombay Sapphire",     759: "Gordon's gin",
  760: "Gordon's gin",        761: "Beefeater gin",
  762: "Beefeater gin",       763: "Martell (cognac)",
  764: "Ararat (brandy)",     765: "Ararat (brandy)",
  766: "Ararat (brandy)",     767: "Ararat (brandy)",
  768: "Ararat (brandy)",     769: "Armenian cognac",
  770: "Armenian cognac",
  // Водка
  780: "Reyka",               781: "Absolut Elyx",
  782: "Grey Goose (vodka)",  783: "Tito's Handmade Vodka",
  784: "Smirnoff",            785: "Finlandia (vodka)",
  786: "Absolut Vodka",       787: "Absolut Vodka",
  788: "Russian Standard vodka", 789: "Nemiroff",
  790: "Nemiroff",            791: "Vodka",
  792: "Vodka",               793: "Vodka",
  794: "Vodka",               795: "Romanov (vodka)",
  796: "Vodka",               797: "Vodka",
  798: "Vodka",               799: "Vodka",
  800: "Vodka",               801: "Vodka",
  802: "Vodka",               803: "Vodka",
  // Ликёры
  810: "Jägermeister",        811: "Martini (vermouth)",
  812: "Martini (vermouth)",  813: "Martini (vermouth)",
  814: "Kahlúa",              815: "Baileys Irish Cream",
  // Пиво разливное (620-651)
  620: "Beer",  621: "Žatec",   622: "Žatec",
  623: "Bavaria (beer)", 624: "Bavaria (beer)",
  625: "Bremen (beer)", 626: "Bremen (beer)",
  627: "Beer", 628: "Beer",
  629: "Carlsberg beer", 630: "Carlsberg beer",
  631: "Kronenbourg 1664", 632: "Kronenbourg 1664",
  633: "Kozel (beer)", 634: "Kozel (beer)",
  635: "Zhiguli beer", 636: "Zhiguli beer",
  637: "Krušovice", 638: "Krušovice",
  // Башни
  639: "Beer tower", 640: "Beer tower", 641: "Beer tower",
  642: "Beer tower", 643: "Beer tower", 644: "Beer tower",
  645: "Beer tower", 646: "Beer tower", 647: "Beer tower",
  648: "Beer tower", 649: "Beer tower", 650: "Beer tower", 651: "Beer tower",
  // Бутылочное
  660: "Budweiser", 661: "Heineken",
  662: "Miller Lite", 663: "London Pride",
  664: "Stout", 665: "Beer",
  666: "Staropramen", 667: "Baltika", 668: "Beer",
  // Вино
  860: "Asti Spumante", 861: "Prosecco",
  862: "Prosecco", 863: "Martini Asti",
  864: "Prosecco", 865: "Lambrusco",
  866: "Lambrusco", 867: "Moscato d'Asti", 868: "Lambrusco",
  870: "Chardonnay", 871: "Sauvignon blanc",
  872: "White wine", 873: "Sauvignon blanc",
  874: "Pinot grigio", 875: "White wine", 876: "White wine",
  880: "Zinfandel", 881: "Red wine",
  882: "Merlot", 883: "Cabernet Sauvignon",
  884: "Cabernet Sauvignon", 885: "Red wine", 886: "Red wine",
  887: "Kindzmarauli", 888: "Tsinandali",
  889: "Alazani Valley wine", 890: "Alazani Valley wine", 891: "Pinot gris",
  892: "Red wine", 893: "Red wine",
};

const wikiImgCache = {};
const wikiImgLoading = {};
const brokenMenuImages = {};

function handleMenuImageError(img, itemId) {
  img.style.display = 'none';
  const fallback = img.nextElementSibling;
  if (fallback) fallback.style.display = 'flex';
  if (!brokenMenuImages[itemId]) {
    brokenMenuImages[itemId] = true;
    loadWikiImage(itemId, true);
  }
}

async function loadWikiImage(itemId, force = false) {
  if (!force && IMGS[itemId]) return; // already has image
  const query = WIKI_MAP[itemId];
  if (!query) return;
  if (wikiImgLoading[itemId]) return;
  if (wikiImgCache[query] !== undefined) {
    if (wikiImgCache[query]) applyImageToCards(itemId, wikiImgCache[query]);
    return;
  }
  wikiImgLoading[itemId] = true;
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
    const res = await fetch(url);
    const data = await res.json();
    const img = data?.thumbnail?.source?.replace('/200px-','/400px-').replace('/320px-','/400px-') || '';
    wikiImgCache[query] = img;
    if (img) {
      IMGS[itemId] = img;
      applyImageToCards(itemId, img);
    }
  } catch(e) {
  } finally {
    delete wikiImgLoading[itemId];
  }
}

function applyImageToCards(itemId, imgUrl) {
  const card = document.getElementById('card-' + itemId);
  if (!card) return;
  const imgWrap = card.querySelector('.card-img');
  if (!imgWrap) return;
  const existingImg = imgWrap.querySelector('img');
  const fallback = imgWrap.querySelector('.fallback');
  if (existingImg) {
    existingImg.src = imgUrl;
    existingImg.style.display = 'block';
    if (fallback) fallback.style.display = 'none';
  } else {
    const img = document.createElement('img');
    img.src = imgUrl;
    img.alt = '';
    img.loading = 'lazy';
    img.onclick = (e) => { openLightbox(imgUrl, ''); e.stopPropagation(); };
    img.style.width = '100%';
    img.style.height = '100%';
    img.style.objectFit = 'cover';
    img.onerror = () => handleMenuImageError(img, itemId);
    imgWrap.insertBefore(img, fallback);
    if (fallback) fallback.style.display = 'none';
  }
  // Also update cart if open
  const ci = document.querySelector(`.ci-img img[alt=""]`);
}

// Load images for visible bar items using IntersectionObserver
function initWikiImageLoader() {
  const ids = Object.keys(WIKI_MAP).map(Number);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = parseInt(entry.target.id.replace('card-', ''));
          if (ids.includes(id)) loadWikiImage(id);
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '200px' });
    
    ids.forEach(id => {
      const card = document.getElementById('card-' + id);
      if (card) observer.observe(card);
    });
  } else {
    // Fallback: load all
    ids.forEach(id => loadWikiImage(id));
  }
}

function updateWorkingStatus(){
 const now=new Date();
 const day=now.getDay(); //0 sun 1 mon
 const mins=now.getHours()*60+now.getMinutes();
 let open=false;
 let message='';
 if(day===1){
   open = mins>=18*60 && mins<=24*60+30;
   message = open ? '🟢 Сейчас принимаем заказы (до 00:30)' : '🔴 В понедельник принимаем заказы с 18:00 до 00:30';
 } else {
   open = mins>=13*60 && mins<=24*60+30;
   message = open ? '🟢 Сейчас принимаем заказы (до 00:30)' : '🔴 Сегодня принимаем заказы с 13:00 до 00:30';
 }
 let el=document.getElementById('workStatus');
 if(!el){
   el=document.createElement('div');
   el.id='workStatus';
   el.style.cssText='position:relative;top:0;z-index:9999;padding:12px;text-align:center;font-weight:700;background:#111;color:#fff';
   document.body.prepend(el);
 }
 el.textContent=message;
}
document.addEventListener('DOMContentLoaded',updateWorkingStatus);

// ===== CLOSED MODAL JS =====
function isRestaurantOpen() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun..6=Sat
  const mins = now.getHours() * 60 + now.getMinutes();
  if (day === 1) { // Monday
    return mins >= 18 * 60 && mins <= 24 * 60 + 30;
  }
  return mins >= 13 * 60 && mins <= 24 * 60 + 30;
}

function closeClosedModal() {
  const overlay = document.getElementById('closed-modal-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity .25s';
    setTimeout(() => { overlay.style.display = 'none'; }, 250);
  }
}

document.addEventListener('DOMContentLoaded', function() {
  if (!isRestaurantOpen()) {
    const overlay = document.getElementById('closed-modal-overlay');
    if (overlay) overlay.style.display = 'flex';
  }
});
// ===== END CLOSED MODAL JS =====

document.addEventListener('DOMContentLoaded',()=>{try{enterMode();}catch(e){console.log(e)}});

(function(){
function scrollFocused(){
 const el=document.activeElement;
 if(el && (el.tagName==='INPUT' || el.tagName==='TEXTAREA')){
   setTimeout(()=>{el.scrollIntoView({block:'center',behavior:USE_LIGHT_IOS_MODE?'auto':'smooth'});},300);
 }
}
if(window.visualViewport){
 function updateVH(){
   document.documentElement.style.setProperty('--vvh', window.visualViewport.height+'px');
 }
 updateVH();
 window.visualViewport.addEventListener('resize', ()=>{updateVH();scrollFocused();});
}
document.addEventListener('focusin', scrollFocused);
})();

// ===== NIGHT MODE =====
(function() {
  var saved = localStorage.getItem('chechil_night');
  var hour = new Date().getHours();
  var isNight = saved !== null ? saved === '1' : (hour >= 22 || hour < 7);
  if (isNight) {
    document.body.classList.add('night');
    var btn = document.getElementById('night-toggle');
    if (btn) btn.textContent = '☀️';
  }
})();

function toggleNight() {
  var body = document.body;
  var btn = document.getElementById('night-toggle');
  var isNight = body.classList.toggle('night');
  btn.textContent = isNight ? '☀️' : '🌙';
  localStorage.setItem('chechil_night', isNight ? '1' : '0');
}

// Auto night mode hint (shown once per session)
window.addEventListener('load', function() {
  var hour = new Date().getHours();
  if ((hour >= 22 || hour < 7) && !sessionStorage.getItem('night_hint_shown')) {
    sessionStorage.setItem('night_hint_shown', '1');
    var hint = document.createElement('div');
    hint.className = 'night-hint';
    hint.textContent = '🌙 Включён ночной режим';
    document.body.appendChild(hint);
    setTimeout(function() { hint.classList.add('show'); }, 500);
    setTimeout(function() { hint.classList.remove('show'); setTimeout(function() { hint.remove(); }, 400); }, 3000);
  }
});
