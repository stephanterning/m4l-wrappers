{
  "patcher": {
    "description": "Black Box Analog Design HG-2 VST3 stereo wrapper",
    "tags": "VST3 Black Box Analog Design HG-2",
    "digest": "Black Box HG-2 Wrapper V2",
    "boxes": [
      {
        "box": {
          "id": "hg2-param0",
          "varname": "param0",
          "maxclass": "live.toggle",
          "patching_rect": [
            20,
            510,
            100,
            20
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "HG-2 Power",
              "parameter_shortname": "HG-2 Power",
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
          "annotation": "HG-2 processing in the original editor. The wrapper’s own gain stages remain active.",
          "annotation_name": "HG-2 Power",
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "hg2-param1",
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
              "parameter_longname": "Pentode",
              "parameter_shortname": "Pentode",
              "parameter_mmin": 0,
              "parameter_mmax": 100,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                50
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 5
            }
          },
          "presentation": 1,
          "presentation_rect": [
            150,
            48,
            56,
            56
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Drives the pentode and the triode that follows it.",
          "annotation_name": "Pentode",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "hg2-param2",
          "varname": "param2",
          "maxclass": "live.slider",
          "patching_rect": [
            20,
            574,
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
              "parameter_longname": "Triode",
              "parameter_shortname": "Triode",
              "parameter_mmin": 0,
              "parameter_mmax": 100,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                50
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 5
            }
          },
          "presentation": 1,
          "presentation_rect": [
            314,
            48,
            56,
            56
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Drives the second tube stage.",
          "annotation_name": "Triode",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "hg2-param3",
          "varname": "param3",
          "maxclass": "live.toggle",
          "patching_rect": [
            20,
            606,
            100,
            20
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Saturation In",
              "parameter_shortname": "Saturation In",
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
          "annotation": "Switches the parallel saturation circuit in or out.",
          "annotation_name": "Saturation In",
          "presentation": 1,
          "presentation_rect": [
            12,
            115,
            42,
            37
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "hg2-param4",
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
              "parameter_longname": "Saturation",
              "parameter_shortname": "Saturation",
              "parameter_mmin": 0,
              "parameter_mmax": 100,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                50
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 5
            }
          },
          "presentation": 1,
          "presentation_rect": [
            66,
            85,
            42,
            50
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Blends the parallel saturation circuit into the main path.",
          "annotation_name": "Saturation",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "hg2-param5",
          "varname": "param5",
          "maxclass": "live.tab",
          "patching_rect": [
            20,
            670,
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
              "parameter_longname": "Saturation Frequency",
              "parameter_shortname": "Saturation Frequency",
              "parameter_mmin": 0,
              "parameter_mmax": 2,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Low",
                "Flat",
                "High"
              ]
            }
          },
          "annotation": "Selects the frequency range sent to the parallel circuit.",
          "annotation_name": "Saturation Frequency",
          "mode": 0,
          "multiline": 0,
          "spacing_x": 0,
          "presentation": 1,
          "presentation_rect": [
            25,
            43,
            123,
            24
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "hg2-param6",
          "varname": "param6",
          "maxclass": "live.toggle",
          "patching_rect": [
            20,
            702,
            100,
            20
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Alt Tube",
              "parameter_shortname": "Alt Tube",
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
          "annotation": "Selects the more aggressive parallel tube model.",
          "annotation_name": "Alt Tube",
          "presentation": 1,
          "presentation_rect": [
            117,
            115,
            48,
            37
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "hg2-param7",
          "varname": "param7",
          "maxclass": "live.toggle",
          "patching_rect": [
            20,
            734,
            100,
            20
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Air In",
              "parameter_shortname": "Air In",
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
          "annotation": "Enables high-frequency lift after saturation.",
          "annotation_name": "Air In",
          "presentation": 1,
          "presentation_rect": [
            322,
            119,
            40,
            36
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "hg2-param8",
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
              "parameter_longname": "Air Amount",
              "parameter_shortname": "Air Amount",
              "parameter_mmin": 0,
              "parameter_mmax": 100,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                50
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 5
            }
          },
          "presentation": 1,
          "presentation_rect": [
            378,
            95,
            40,
            50
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Adjusts the lift around 10 kHz.",
          "annotation_name": "Air Amount",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "hg2-param9",
          "varname": "param9",
          "maxclass": "live.tab",
          "patching_rect": [
            20,
            798,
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
              "parameter_longname": "Calibration",
              "parameter_shortname": "Calibration",
              "parameter_mmin": 0,
              "parameter_mmax": 2,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_type": 2,
              "parameter_modmode": 0,
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Dark",
                "Norm",
                "Bright"
              ]
            }
          },
          "annotation": "Sets the high-frequency response of the modeled hardware.",
          "annotation_name": "Calibration",
          "mode": 0,
          "multiline": 0,
          "spacing_x": 0,
          "presentation": 1,
          "presentation_rect": [
            132,
            3,
            121,
            22
          ],
          "jspainterfile": "wrapper-transparent.js"
        }
      },
      {
        "box": {
          "id": "hg2-param10",
          "varname": "param10",
          "maxclass": "live.numbox",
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
              "parameter_longname": "Density",
              "parameter_shortname": "Density",
              "parameter_mmin": -100,
              "parameter_mmax": 100,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 5
            }
          },
          "presentation": 1,
          "presentation_rect": [
            255,
            1,
            89,
            26
          ],
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Changes the drive of both tube stages with internal level compensation.",
          "annotation_name": "Density",
          "fontsize": 17.0
        }
      },
      {
        "box": {
          "id": "hg2-param11",
          "varname": "param11",
          "maxclass": "live.numbox",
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
              "parameter_longname": "Input Gain",
              "parameter_shortname": "Input Gain",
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
            345,
            1,
            91,
            26
          ],
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Trims the wet path only.",
          "annotation_name": "Input Gain",
          "fontsize": 17.0
        }
      },
      {
        "box": {
          "id": "hg2-param12",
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
              "parameter_longname": "Output",
              "parameter_shortname": "Output",
              "parameter_mmin": 0,
              "parameter_mmax": 100,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                50
              ],
              "parameter_type": 0,
              "parameter_modmode": 0,
              "parameter_unitstyle": 5
            }
          },
          "presentation": 1,
          "presentation_rect": [
            427,
            48,
            56,
            56
          ],
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Adjusts HG-2 output before the wrapper’s Post Gain.",
          "annotation_name": "Output",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "hg2-param13",
          "varname": "param13",
          "maxclass": "live.numbox",
          "patching_rect": [
            20,
            926,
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
            437,
            1,
            83,
            26
          ],
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Blends dry and processed audio.",
          "annotation_name": "Mix",
          "fontsize": 17.0
        }
      },
      {
        "box": {
          "background": 1,
          "filename": "hg2-panel.js",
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
            520,
            169
          ],
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            520,
            169
          ],
          "varname": "face",
          "annotation": "Click Open plug-in to edit HG-2. Saturation is a separate parallel circuit.",
          "annotation_name": "HG-2"
        }
      },
      {
        "box": {
          "id": "hg2-param0ctl",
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
          "id": "hg2-param1ctl",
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
          "id": "hg2-param2ctl",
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
          "id": "hg2-param3ctl",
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
          "id": "hg2-param4ctl",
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
          "id": "hg2-param5ctl",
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
          "id": "hg2-param6ctl",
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
          "id": "hg2-param7ctl",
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
          "id": "hg2-param8ctl",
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
          "id": "hg2-param9ctl",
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
          "id": "hg2-param10ctl",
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
          "id": "hg2-param11ctl",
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
          "id": "hg2-param12ctl",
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
          "id": "hg2-param13ctl",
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
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "hg2-param0",
            0
          ],
          "destination": [
            "hg2-param0ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param0ctl",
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
            "hg2-param1",
            0
          ],
          "destination": [
            "hg2-param1ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param1ctl",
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
            "hg2-param2",
            0
          ],
          "destination": [
            "hg2-param2ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param2ctl",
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
            "hg2-param3",
            0
          ],
          "destination": [
            "hg2-param3ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param3ctl",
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
            "hg2-param4",
            0
          ],
          "destination": [
            "hg2-param4ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param4ctl",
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
            "hg2-param5",
            0
          ],
          "destination": [
            "hg2-param5ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param5ctl",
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
            "hg2-param6",
            0
          ],
          "destination": [
            "hg2-param6ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param6ctl",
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
            "hg2-param7",
            0
          ],
          "destination": [
            "hg2-param7ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param7ctl",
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
            "hg2-param8",
            0
          ],
          "destination": [
            "hg2-param8ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param8ctl",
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
            "hg2-param9",
            0
          ],
          "destination": [
            "hg2-param9ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param9ctl",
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
            "hg2-param10",
            0
          ],
          "destination": [
            "hg2-param10ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param10ctl",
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
            "hg2-param11",
            0
          ],
          "destination": [
            "hg2-param11ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param11ctl",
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
            "hg2-param12",
            0
          ],
          "destination": [
            "hg2-param12ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param12ctl",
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
            "hg2-param13",
            0
          ],
          "destination": [
            "hg2-param13ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "hg2-param13ctl",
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
          "name": "HG-2",
          "parameters": [
            "Saturation",
            "Pentode",
            "Triode",
            "Output",
            "Air Amount",
            "Density",
            "Input Gain",
            "Mix"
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
          "name": "Switches",
          "parameters": [
            "Saturation In",
            "Saturation Frequency",
            "Alt Tube",
            "Air In",
            "Calibration",
            "HG-2 Power",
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
      "hg2-param0": [
        "HG-2 Power",
        "HG-2 Power",
        0
      ],
      "hg2-param1": [
        "Pentode",
        "Pentode",
        0
      ],
      "hg2-param2": [
        "Triode",
        "Triode",
        0
      ],
      "hg2-param3": [
        "Saturation In",
        "Saturation In",
        0
      ],
      "hg2-param4": [
        "Saturation",
        "Saturation",
        0
      ],
      "hg2-param5": [
        "Saturation Frequency",
        "Saturation Frequency",
        0
      ],
      "hg2-param6": [
        "Alt Tube",
        "Alt Tube",
        0
      ],
      "hg2-param7": [
        "Air In",
        "Air In",
        0
      ],
      "hg2-param8": [
        "Air Amount",
        "Air Amount",
        0
      ],
      "hg2-param9": [
        "Calibration",
        "Calibration",
        0
      ],
      "hg2-param10": [
        "Density",
        "Density",
        0
      ],
      "hg2-param11": [
        "Input Gain",
        "Input Gain",
        0
      ],
      "hg2-param12": [
        "Output",
        "Output",
        0
      ],
      "hg2-param13": [
        "Mix",
        "Mix",
        0
      ]
    }
  }
}
