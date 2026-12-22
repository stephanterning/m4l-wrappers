{
  "patcher": {
    "description": "Soundtoys Decapitator VST3 stereo wrapper",
    "tags": "VST3 Soundtoys Decapitator",
    "digest": "Decapitator Wrapper",
    "boxes": [
      {
        "box": {
          "id": "decap-param1",
          "varname": "param1",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            546,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Drive",
              "parameter_shortname": "Drive",
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 1
            }
          },
          "presentation": 1,
          "presentation_rect": [
            26,
            44,
            80,
            80
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Adjusts the amount of saturation inside Decapitator.",
          "annotation_name": "Drive",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "decap-param3",
          "varname": "param3",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            618,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Low Cut",
              "parameter_shortname": "Low Cut",
              "parameter_mmin": 20,
              "parameter_mmax": 1000,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                20
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 3
            }
          },
          "presentation": 1,
          "presentation_rect": [
            171,
            69,
            46,
            50
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Filters low frequencies before saturation.",
          "annotation_name": "Low Cut",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "decap-param4",
          "varname": "param4",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            654,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Tone",
              "parameter_shortname": "Tone",
              "parameter_mmin": -12,
              "parameter_mmax": 12,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            230,
            69,
            46,
            50
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Tilts the tone darker or brighter.",
          "annotation_name": "Tone",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "decap-param5",
          "varname": "param5",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            690,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "High Cut",
              "parameter_shortname": "High Cut",
              "parameter_mmin": 1000,
              "parameter_mmax": 20000,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                20000
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 3
            }
          },
          "presentation": 1,
          "presentation_rect": [
            289,
            69,
            46,
            50
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Filters high frequencies after saturation.",
          "annotation_name": "High Cut",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "decap-param6",
          "varname": "param6",
          "maxclass": "live.slider",
          "patching_rect": [
            210,
            510,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Mix",
              "parameter_shortname": "Mix",
              "parameter_mmin": 0,
              "parameter_mmax": 100,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                100
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 5
            }
          },
          "presentation": 1,
          "presentation_rect": [
            434,
            74,
            46,
            50
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Blends the original signal with the signal processed by Decapitator.",
          "annotation_name": "Mix",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "decap-param10",
          "varname": "param10",
          "maxclass": "live.slider",
          "patching_rect": [
            210,
            654,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "OutputTrim",
              "parameter_shortname": "OutputTrim",
              "parameter_mmin": -24,
              "parameter_mmax": 0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            371,
            23,
            44,
            50
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Adjusts Decapitator's internal output trim. A (AutoGain) or — (unconfirmed trim) means the dial is read-only. Set Output in the Soundtoys editor to restore a confirmed value, or use Post Gain for the final level. Automation and Rack Macros still work.",
          "annotation_name": "Output Trim",
          "relative": 1
        }
      },
      {
        "box": {
          "background": 1,
          "filename": "decapitator-panel.js",
          "id": "ox-face",
          "maxclass": "v8ui",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "parameter_enable": 0,
          "patching_rect": [
            12.0,
            12.0,
            506,
            169.0
          ],
          "presentation": 1,
          "presentation_rect": [
            0.0,
            0.0,
            506,
            169.0
          ],
          "varname": "face",
          "annotation": "Output is read-only while it shows A (AutoGain) or — (unconfirmed trim). Use Open plug-in to set Output in Soundtoys, or adjust the final level with Post Gain. Automation and Rack Macros still work. Choose style A (Ampex 350 tape preamp), E (Chandler/EMI TG Channel), N (Neve 1057), T (Culture Vulture triode) or P (Culture Vulture pentode).",
          "annotation_name": "Decapitator"
        }
      },
      {
        "box": {
          "id": "decap-param0",
          "varname": "param0",
          "maxclass": "live.tab",
          "patching_rect": [
            20,
            510,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Style",
              "parameter_shortname": "Style",
              "parameter_mmin": 0,
              "parameter_mmax": 4,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "A",
                "E",
                "N",
                "T",
                "P"
              ]
            }
          },
          "annotation": "Selects the circuit Decapitator models. Each style has its own saturation character.",
          "annotation_name": "Style",
          "mode": 0,
          "multiline": 0,
          "spacing_x": 13.0,
          "presentation": 1,
          "presentation_rect": [
            152.0,
            131,
            202,
            30
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "decap-param0ctl",
          "varname": "param0ctl",
          "maxclass": "newobj",
          "text": "prepend control 0",
          "patching_rect": [
            125,
            510,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param1ctl",
          "varname": "param1ctl",
          "maxclass": "newobj",
          "text": "prepend control 1",
          "patching_rect": [
            125,
            546,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param2",
          "varname": "param2",
          "maxclass": "live.toggle",
          "patching_rect": [
            20,
            582,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Punish",
              "parameter_shortname": "Punish",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          },
          "annotation": "Adds 20 dB of drive for heavier saturation.",
          "annotation_name": "Punish",
          "presentation": 1,
          "presentation_rect": [
            116.0,
            27,
            28,
            28
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "decap-param2ctl",
          "varname": "param2ctl",
          "maxclass": "newobj",
          "text": "prepend control 2",
          "patching_rect": [
            125,
            582,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param3ctl",
          "varname": "param3ctl",
          "maxclass": "newobj",
          "text": "prepend control 3",
          "patching_rect": [
            125,
            618,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param4ctl",
          "varname": "param4ctl",
          "maxclass": "newobj",
          "text": "prepend control 4",
          "patching_rect": [
            125,
            654,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param5ctl",
          "varname": "param5ctl",
          "maxclass": "newobj",
          "text": "prepend control 5",
          "patching_rect": [
            125,
            690,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param6ctl",
          "varname": "param6ctl",
          "maxclass": "newobj",
          "text": "prepend control 6",
          "patching_rect": [
            315,
            510,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param7",
          "varname": "param7",
          "maxclass": "live.toggle",
          "patching_rect": [
            210,
            546,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "AutoGain",
              "parameter_shortname": "AutoGain",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          },
          "annotation": "Lets Decapitator compensate its internal output level as Drive or Punish changes.",
          "annotation_name": "AutoGain",
          "presentation": 1,
          "presentation_rect": [
            418.0,
            42,
            30,
            19
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "decap-param7ctl",
          "varname": "param7ctl",
          "maxclass": "newobj",
          "text": "prepend control 7",
          "patching_rect": [
            315,
            546,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param8",
          "varname": "param8",
          "maxclass": "live.toggle",
          "patching_rect": [
            210,
            582,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Thump",
              "parameter_shortname": "Thump",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          },
          "annotation": "Adds a low-frequency boost around the Low Cut frequency.",
          "annotation_name": "Thump",
          "presentation": 1,
          "presentation_rect": [
            127.0,
            93,
            30,
            19
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "decap-param8ctl",
          "varname": "param8ctl",
          "maxclass": "newobj",
          "text": "prepend control 8",
          "patching_rect": [
            315,
            582,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param9",
          "varname": "param9",
          "maxclass": "live.toggle",
          "patching_rect": [
            210,
            618,
            100,
            18
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "High Cut Slope",
              "parameter_shortname": "High Cut Slope",
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Gentle",
                "Steep"
              ]
            }
          },
          "annotation": "Switches the High Cut filter between its gentle and steep slopes.",
          "annotation_name": "High Cut Slope",
          "presentation": 1,
          "presentation_rect": [
            349.0,
            93,
            30,
            19
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "decap-param9ctl",
          "varname": "param9ctl",
          "maxclass": "newobj",
          "text": "prepend control 9",
          "patching_rect": [
            315,
            618,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "decap-param10ctl",
          "varname": "param10ctl",
          "maxclass": "newobj",
          "text": "prepend control 10",
          "patching_rect": [
            315,
            654,
            80,
            18
          ]
        }
      },
      {
        "box": {
          "id": "trimOrigin",
          "maxclass": "live.numbox",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "patching_rect": [
            630,
            655,
            70,
            20
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_invisible": 3,
              "parameter_longname": "Output compensation source",
              "parameter_modmode": 0,
              "parameter_shortname": "Trim source",
              "parameter_type": 0,
              "parameter_mmin": -1.0,
              "parameter_mmax": 4.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_visible_undoable": 0
            }
          },
          "varname": "trimOrigin",
          "parameter_enable": 1,
          "parameter_mappable": 0
        }
      },
      {
        "box": {
          "id": "bankTurn",
          "varname": "bankTurn",
          "maxclass": "newobj",
          "text": "deferlow",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            30,
            1500,
            65,
            21
          ]
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "decap-param0",
            0
          ],
          "destination": [
            "decap-param0ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param0ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param1",
            0
          ],
          "destination": [
            "decap-param1ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param1ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param2",
            0
          ],
          "destination": [
            "decap-param2ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param2ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param3",
            0
          ],
          "destination": [
            "decap-param3ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param3ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param4",
            0
          ],
          "destination": [
            "decap-param4ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param4ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param5",
            0
          ],
          "destination": [
            "decap-param5ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param5ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param6",
            0
          ],
          "destination": [
            "decap-param6ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param6ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param7",
            0
          ],
          "destination": [
            "decap-param7ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param7ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param8",
            0
          ],
          "destination": [
            "decap-param8ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param8ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param9",
            0
          ],
          "destination": [
            "decap-param9ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param9ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param10",
            0
          ],
          "destination": [
            "decap-param10ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "decap-param10ctl",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "bankTurn",
            0
          ],
          "destination": [
            "ox-ctrl",
            0
          ]
        }
      }
    ],
    "parameters": {
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Decapitator",
          "parameters": [
            "Style",
            "Drive",
            "Punish",
            "Low Cut",
            "Tone",
            "High Cut",
            "Mix",
            "AutoGain"
          ],
          "buttons": [
            "-",
            "-",
            "-",
            "-",
            "-",
            "-",
            "-",
            "-"
          ]
        },
        "1": {
          "index": 1,
          "name": "Trim and filters",
          "parameters": [
            "Thump",
            "High Cut Slope",
            "OutputTrim",
            "-",
            "-",
            "-",
            "-",
            "-"
          ],
          "buttons": [
            "-",
            "-",
            "-",
            "-",
            "-",
            "-",
            "-",
            "-"
          ]
        }
      },
      "decap-param0": [
        "Style",
        "Style",
        0
      ],
      "decap-param1": [
        "Drive",
        "Drive",
        0
      ],
      "decap-param2": [
        "Punish",
        "Punish",
        0
      ],
      "decap-param3": [
        "Low Cut",
        "Low Cut",
        0
      ],
      "decap-param4": [
        "Tone",
        "Tone",
        0
      ],
      "decap-param5": [
        "High Cut",
        "High Cut",
        0
      ],
      "decap-param6": [
        "Mix",
        "Mix",
        0
      ],
      "decap-param7": [
        "AutoGain",
        "AutoGain",
        0
      ],
      "decap-param8": [
        "Thump",
        "Thump",
        0
      ],
      "decap-param9": [
        "High Cut Slope",
        "High Cut Slope",
        0
      ],
      "decap-param10": [
        "OutputTrim",
        "OutputTrim",
        0
      ],
      "trimOrigin": [
        "Output compensation source",
        "Trim source",
        0
      ]
    }
  }
}
