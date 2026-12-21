{
  "patcher": {
    "description": "UADx Studer A800 Tape Recorder VST3 stereo wrapper",
    "tags": "VST3 UADx Studer A800 Tape Recorder",
    "digest": "Studer A800 Wrapper V2",
    "boxes": [
      {
        "box": {
          "id": "studer-param0",
          "varname": "param0",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            510,
            100,
            20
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
              "parameter_longname": "Input Level",
              "parameter_shortname": "Input Level",
              "parameter_mmin": -12,
              "parameter_mmax": 24,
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
            90,
            95,
            98,
            73
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Input Level",
          "annotation_name": "Input Level",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "studer-param0ctl",
          "varname": "param0ctl",
          "maxclass": "newobj",
          "text": "prepend control 0",
          "patching_rect": [
            128,
            510,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param1",
          "varname": "param1",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            542,
            100,
            20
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
              "parameter_longname": "Output Level",
              "parameter_shortname": "Output Level",
              "parameter_mmin": -24,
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
            301,
            95,
            98,
            73
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Output Level",
          "annotation_name": "Output Level",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "studer-param1ctl",
          "varname": "param1ctl",
          "maxclass": "newobj",
          "text": "prepend control 1",
          "patching_rect": [
            128,
            542,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param2",
          "varname": "param2",
          "maxclass": "live.tab",
          "patching_rect": [
            20,
            574,
            100,
            20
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
              "parameter_longname": "Path Select",
              "parameter_shortname": "Path Select",
              "parameter_mmin": 0,
              "parameter_mmax": 3,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                3
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Thru",
                "Input",
                "Sync",
                "Repro"
              ]
            }
          },
          "annotation": "Path Select",
          "annotation_name": "Path Select",
          "mode": 0,
          "multiline": 1,
          "spacing_x": 0,
          "presentation": 1,
          "presentation_rect": [
            10,
            55,
            66,
            108
          ],
          "jspainterfile": "wrapper-transparent.js",
          "spacing_y": 0,
          "fontsize": 15
        }
      },
      {
        "box": {
          "id": "studer-param2ctl",
          "varname": "param2ctl",
          "maxclass": "newobj",
          "text": "prepend control 2",
          "patching_rect": [
            128,
            574,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param3",
          "varname": "param3",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            606,
            100,
            20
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
              "parameter_longname": "IPS",
              "parameter_shortname": "IPS",
              "parameter_mmin": 0,
              "parameter_mmax": 3,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                2
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "7.5 IPS",
                "15 IPS",
                "30 IPS"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            193,
            95,
            102,
            73
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "IPS",
          "annotation_name": "IPS",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "studer-param3ctl",
          "varname": "param3ctl",
          "maxclass": "newobj",
          "text": "prepend control 3",
          "patching_rect": [
            128,
            606,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param4",
          "varname": "param4",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            638,
            100,
            20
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
              "parameter_longname": "Tape Type",
              "parameter_shortname": "Tape Type",
              "parameter_mmin": 0,
              "parameter_mmax": 3,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "250",
                "456",
                "900",
                "GP9"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            90,
            21,
            98,
            73
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Tape Type",
          "annotation_name": "Tape Type",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "studer-param4ctl",
          "varname": "param4ctl",
          "maxclass": "newobj",
          "text": "prepend control 4",
          "patching_rect": [
            128,
            638,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param5",
          "varname": "param5",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            670,
            100,
            20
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
              "parameter_longname": "Cal Level",
              "parameter_shortname": "Cal Level",
              "parameter_mmin": 0,
              "parameter_mmax": 3,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "+3 dB",
                "+6 dB",
                "+7.5 dB",
                "+9 dB"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            301,
            21,
            98,
            73
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Cal Level",
          "annotation_name": "Cal Level",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "studer-param5ctl",
          "varname": "param5ctl",
          "maxclass": "newobj",
          "text": "prepend control 5",
          "patching_rect": [
            128,
            670,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param6",
          "varname": "param6",
          "maxclass": "live.tab",
          "patching_rect": [
            20,
            702,
            100,
            20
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
              "parameter_longname": "Emphasis EQ",
              "parameter_shortname": "Emphasis EQ",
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
                "NAB",
                "CCIR"
              ]
            }
          },
          "annotation": "Emphasis EQ",
          "annotation_name": "Emphasis EQ",
          "mode": 0,
          "multiline": 0,
          "spacing_x": 0,
          "presentation": 1,
          "presentation_rect": [
            647,
            23,
            74,
            42
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "studer-param6ctl",
          "varname": "param6ctl",
          "maxclass": "newobj",
          "text": "prepend control 6",
          "patching_rect": [
            128,
            702,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param7",
          "varname": "param7",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            734,
            100,
            20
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
              "parameter_longname": "HF Record EQ",
              "parameter_shortname": "HF Record EQ",
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1.7999267578125
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_invisible": 4,
              "parameter_visible_undoable": 0
            }
          },
          "presentation": 1,
          "presentation_rect": [
            411,
            24,
            43,
            65
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "HF Record EQ",
          "annotation_name": "HF Record EQ",
          "relative": 1,
          "parameter_mappable": 0
        }
      },
      {
        "box": {
          "id": "studer-param7ctl",
          "varname": "param7ctl",
          "maxclass": "newobj",
          "text": "prepend control 7",
          "patching_rect": [
            128,
            734,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param8",
          "varname": "param8",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            766,
            100,
            20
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
              "parameter_longname": "Bias",
              "parameter_shortname": "Bias",
              "parameter_mmin": 0,
              "parameter_mmax": 15.5,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                10.1756591796875
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_invisible": 4,
              "parameter_visible_undoable": 0
            }
          },
          "presentation": 1,
          "presentation_rect": [
            411,
            90,
            43,
            65
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Bias",
          "annotation_name": "Bias",
          "relative": 1,
          "parameter_mappable": 0
        }
      },
      {
        "box": {
          "id": "studer-param8ctl",
          "varname": "param8ctl",
          "maxclass": "newobj",
          "text": "prepend control 8",
          "patching_rect": [
            128,
            766,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param9",
          "varname": "param9",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            798,
            100,
            20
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
              "parameter_longname": "Sync HF EQ",
              "parameter_shortname": "Sync HF EQ",
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                3.499755859375
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_invisible": 4,
              "parameter_visible_undoable": 0
            }
          },
          "presentation": 1,
          "presentation_rect": [
            469,
            24,
            43,
            65
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sync HF EQ",
          "annotation_name": "Sync HF EQ",
          "relative": 1,
          "parameter_mappable": 0
        }
      },
      {
        "box": {
          "id": "studer-param9ctl",
          "varname": "param9ctl",
          "maxclass": "newobj",
          "text": "prepend control 9",
          "patching_rect": [
            128,
            798,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param10",
          "varname": "param10",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            830,
            100,
            20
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
              "parameter_longname": "Sync LF EQ",
              "parameter_shortname": "Sync LF EQ",
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                8.79974365234375
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_invisible": 4,
              "parameter_visible_undoable": 0
            }
          },
          "presentation": 1,
          "presentation_rect": [
            469,
            90,
            43,
            65
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sync LF EQ",
          "annotation_name": "Sync LF EQ",
          "relative": 1,
          "parameter_mappable": 0
        }
      },
      {
        "box": {
          "id": "studer-param10ctl",
          "varname": "param10ctl",
          "maxclass": "newobj",
          "text": "prepend control 10",
          "patching_rect": [
            128,
            830,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param11",
          "varname": "param11",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            862,
            100,
            20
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
              "parameter_longname": "Repro HF EQ",
              "parameter_shortname": "Repro HF EQ",
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                3.499755859375
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_invisible": 4,
              "parameter_visible_undoable": 0
            }
          },
          "presentation": 1,
          "presentation_rect": [
            527,
            24,
            43,
            65
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Repro HF EQ",
          "annotation_name": "Repro HF EQ",
          "relative": 1,
          "parameter_mappable": 0
        }
      },
      {
        "box": {
          "id": "studer-param11ctl",
          "varname": "param11ctl",
          "maxclass": "newobj",
          "text": "prepend control 11",
          "patching_rect": [
            128,
            862,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param12",
          "varname": "param12",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            894,
            100,
            20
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
              "parameter_longname": "Repro LF EQ",
              "parameter_shortname": "Repro LF EQ",
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                8.79974365234375
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_invisible": 4,
              "parameter_visible_undoable": 0
            }
          },
          "presentation": 1,
          "presentation_rect": [
            527,
            90,
            43,
            65
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Repro LF EQ",
          "annotation_name": "Repro LF EQ",
          "relative": 1,
          "parameter_mappable": 0
        }
      },
      {
        "box": {
          "id": "studer-param12ctl",
          "varname": "param12ctl",
          "maxclass": "newobj",
          "text": "prepend control 12",
          "patching_rect": [
            128,
            894,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param13",
          "varname": "param13",
          "maxclass": "live.tab",
          "patching_rect": [
            20,
            926,
            100,
            20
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
              "parameter_longname": "Noise",
              "parameter_shortname": "Noise",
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
          "annotation": "Noise",
          "annotation_name": "Noise",
          "mode": 0,
          "multiline": 0,
          "spacing_x": 0,
          "presentation": 1,
          "presentation_rect": [
            725,
            23,
            70,
            42
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "studer-param13ctl",
          "varname": "param13ctl",
          "maxclass": "newobj",
          "text": "prepend control 13",
          "patching_rect": [
            128,
            926,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param14",
          "varname": "param14",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            958,
            100,
            20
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
              "parameter_longname": "Hum Noise",
              "parameter_shortname": "Hum Noise",
              "parameter_mmin": -25,
              "parameter_mmax": 25,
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
            585,
            24,
            43,
            65
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Hum Noise",
          "annotation_name": "Hum Noise",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "studer-param14ctl",
          "varname": "param14ctl",
          "maxclass": "newobj",
          "text": "prepend control 14",
          "patching_rect": [
            128,
            958,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param15",
          "varname": "param15",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            990,
            100,
            20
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
              "parameter_longname": "Hiss Noise",
              "parameter_shortname": "Hiss Noise",
              "parameter_mmin": -25,
              "parameter_mmax": 25,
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
            585,
            90,
            43,
            65
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Hiss Noise",
          "annotation_name": "Hiss Noise",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "studer-param15ctl",
          "varname": "param15ctl",
          "maxclass": "newobj",
          "text": "prepend control 15",
          "patching_rect": [
            128,
            990,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "id": "studer-param16",
          "varname": "param16",
          "maxclass": "live.tab",
          "patching_rect": [
            20,
            1022,
            100,
            20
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
              "parameter_longname": "Auto Cal",
              "parameter_shortname": "Auto Cal",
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
          "annotation": "Auto Cal",
          "annotation_name": "Auto Cal",
          "mode": 0,
          "multiline": 0,
          "spacing_x": 0,
          "presentation": 1,
          "presentation_rect": [
            647,
            97,
            74,
            42
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "studer-param16ctl",
          "varname": "param16ctl",
          "maxclass": "newobj",
          "text": "prepend control 16",
          "patching_rect": [
            128,
            1022,
            100,
            20
          ]
        }
      },
      {
        "box": {
          "background": 1,
          "filename": "studer-panel.js",
          "id": "ox-face",
          "maxclass": "v8ui",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "parameter_enable": 0,
          "patching_rect": [
            12,
            12,
            800,
            169
          ],
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            800,
            169
          ],
          "varname": "face",
          "annotation": "Open the UADx editor or show Secondary controls.",
          "annotation_name": "Studer A800"
        }
      },
      {
        "box": {
          "id": "trimRevision",
          "varname": "trimRevision",
          "maxclass": "newobj",
          "text": "pattr trimRevision @parameter_enable 1 @thru 0",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ],
          "patching_rect": [
            20,
            1800,
            325,
            22
          ],
          "restore": [
            0
          ],
          "saved_object_attributes": {
            "parameter_enable": 1,
            "parameter_mappable": 0
          },
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_type": 1,
              "parameter_mmin": 0,
              "parameter_mmax": 16777215,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_invisible": 3,
              "parameter_visible_undoable": 0,
              "parameter_modmode": 0,
              "parameter_longname": "Trim revision",
              "parameter_shortname": "Revision"
            }
          }
        }
      },
      {
        "box": {
          "id": "calibrationSource",
          "varname": "calibrationSource",
          "maxclass": "newobj",
          "text": "pattr calibrationSource @parameter_enable 1 @thru 0",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ],
          "patching_rect": [
            20,
            1835,
            325,
            22
          ],
          "restore": [
            0
          ],
          "saved_object_attributes": {
            "parameter_enable": 1,
            "parameter_mappable": 0
          },
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_type": 1,
              "parameter_mmin": 0,
              "parameter_mmax": 32,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_invisible": 3,
              "parameter_visible_undoable": 0,
              "parameter_modmode": 0,
              "parameter_longname": "Last calibration",
              "parameter_shortname": "Cal source"
            }
          }
        }
      },
      {
        "box": {
          "id": "trimEdits",
          "varname": "trimEdits",
          "maxclass": "newobj",
          "text": "pattr trimEdits @parameter_enable 1 @thru 2",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ],
          "patching_rect": [
            20,
            1870,
            325,
            22
          ],
          "restore": [
            -1,
            -1,
            -1,
            -1,
            -1,
            -1,
            -1
          ],
          "saved_object_attributes": {
            "parameter_enable": 1,
            "parameter_mappable": 0
          },
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_type": 3,
              "parameter_invisible": 1,
              "parameter_longname": "Manual trims",
              "parameter_shortname": "Trims"
            }
          }
        }
      },
      {
        "box": {
          "id": "trimRestore",
          "varname": "trimRestore",
          "maxclass": "newobj",
          "text": "prepend recallTrims",
          "patching_rect": [
            365,
            1870,
            135,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "trimTurn",
          "varname": "trimTurn",
          "maxclass": "newobj",
          "text": "deferlow",
          "patching_rect": [
            535,
            1870,
            135,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      },
      {
        "box": {
          "id": "trimRelease",
          "varname": "trimRelease",
          "maxclass": "newobj",
          "text": "mousefilter",
          "patching_rect": [
            535,
            1800,
            135,
            22
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ]
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "studer-param0",
            0
          ],
          "destination": [
            "studer-param0ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param0ctl",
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
            "studer-param1",
            0
          ],
          "destination": [
            "studer-param1ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param1ctl",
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
            "studer-param2",
            0
          ],
          "destination": [
            "studer-param2ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param2ctl",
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
            "studer-param3",
            0
          ],
          "destination": [
            "studer-param3ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param3ctl",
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
            "studer-param4",
            0
          ],
          "destination": [
            "studer-param4ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param4ctl",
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
            "studer-param5",
            0
          ],
          "destination": [
            "studer-param5ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param5ctl",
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
            "studer-param6",
            0
          ],
          "destination": [
            "studer-param6ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param6ctl",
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
            "studer-param7",
            0
          ],
          "destination": [
            "studer-param7ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param7ctl",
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
            "studer-param8",
            0
          ],
          "destination": [
            "studer-param8ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param8ctl",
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
            "studer-param9",
            0
          ],
          "destination": [
            "studer-param9ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param9ctl",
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
            "studer-param10",
            0
          ],
          "destination": [
            "studer-param10ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param10ctl",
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
            "studer-param11",
            0
          ],
          "destination": [
            "studer-param11ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param11ctl",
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
            "studer-param12",
            0
          ],
          "destination": [
            "studer-param12ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param12ctl",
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
            "studer-param13",
            0
          ],
          "destination": [
            "studer-param13ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param13ctl",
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
            "studer-param14",
            0
          ],
          "destination": [
            "studer-param14ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param14ctl",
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
            "studer-param15",
            0
          ],
          "destination": [
            "studer-param15ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param15ctl",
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
            "studer-param16",
            0
          ],
          "destination": [
            "studer-param16ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "studer-param16ctl",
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
            "trimEdits",
            0
          ],
          "destination": [
            "trimRestore",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "trimRestore",
            0
          ],
          "destination": [
            "trimTurn",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "trimTurn",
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
            "trimRelease",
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
          "name": "Primary",
          "parameters": [
            "Path Select",
            "Tape Type",
            "Cal Level",
            "IPS",
            "Input Level",
            "Output Level",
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
        },
        "1": {
          "index": 1,
          "name": "Calibration",
          "parameters": [
            "HF Record EQ",
            "Bias",
            "Sync HF EQ",
            "Sync LF EQ",
            "Repro HF EQ",
            "Repro LF EQ",
            "Emphasis EQ",
            "Auto Cal"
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
        "2": {
          "index": 2,
          "name": "Noise",
          "parameters": [
            "Noise",
            "Hum Noise",
            "Hiss Noise",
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
      "studer-param0": [
        "Input Level",
        "Input Level",
        0
      ],
      "studer-param1": [
        "Output Level",
        "Output Level",
        0
      ],
      "studer-param2": [
        "Path Select",
        "Path Select",
        0
      ],
      "studer-param3": [
        "IPS",
        "IPS",
        0
      ],
      "studer-param4": [
        "Tape Type",
        "Tape Type",
        0
      ],
      "studer-param5": [
        "Cal Level",
        "Cal Level",
        0
      ],
      "studer-param6": [
        "Emphasis EQ",
        "Emphasis EQ",
        0
      ],
      "studer-param7": [
        "HF Record EQ",
        "HF Record EQ",
        0
      ],
      "studer-param8": [
        "Bias",
        "Bias",
        0
      ],
      "studer-param9": [
        "Sync HF EQ",
        "Sync HF EQ",
        0
      ],
      "studer-param10": [
        "Sync LF EQ",
        "Sync LF EQ",
        0
      ],
      "studer-param11": [
        "Repro HF EQ",
        "Repro HF EQ",
        0
      ],
      "studer-param12": [
        "Repro LF EQ",
        "Repro LF EQ",
        0
      ],
      "studer-param13": [
        "Noise",
        "Noise",
        0
      ],
      "studer-param14": [
        "Hum Noise",
        "Hum Noise",
        0
      ],
      "studer-param15": [
        "Hiss Noise",
        "Hiss Noise",
        0
      ],
      "studer-param16": [
        "Auto Cal",
        "Auto Cal",
        0
      ],
      "trimRevision": [
        "Trim revision",
        "Revision",
        0
      ],
      "calibrationSource": [
        "Last calibration",
        "Cal source",
        0
      ],
      "trimEdits": [
        "Manual trims",
        "Trims",
        0
      ]
    }
  }
}
