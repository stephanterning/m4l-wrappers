{
  "patcher": {
    "description": "Wavesfactory Spectre VST3 stereo wrapper",
    "tags": "VST3 Wavesfactory Spectre",
    "digest": "Spectre Wrapper",
    "boxes": [
      {
        "box": {
          "id": "sp-param0",
          "varname": "param0",
          "maxclass": "live.slider",
          "patching_rect": [
            30,
            835,
            120,
            19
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
              "parameter_longname": "Band 1 Frequency",
              "parameter_shortname": "Band 1 Frequency",
              "parameter_type": 0,
              "parameter_mmin": 20.0,
              "parameter_mmax": 20000.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                42.08000096992389
              ],
              "parameter_unitstyle": 3
            }
          },
          "presentation": 1,
          "presentation_rect": [
            445,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the frequency of this band.",
          "annotation_name": "Band 1 Frequency",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param1",
          "varname": "param1",
          "maxclass": "live.slider",
          "patching_rect": [
            180,
            835,
            120,
            19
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
              "parameter_longname": "Band 1 Gain",
              "parameter_shortname": "Band 1 Gain",
              "parameter_type": 0,
              "parameter_mmin": 0.0,
              "parameter_mmax": 12.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.0
              ],
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            502,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the boost sent to this band's saturation stage.",
          "annotation_name": "Band 1 Gain",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param2",
          "varname": "param2",
          "maxclass": "live.slider",
          "patching_rect": [
            330,
            835,
            120,
            19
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
              "parameter_longname": "Band 1 Q",
              "parameter_shortname": "Band 1 Q",
              "parameter_type": 0,
              "parameter_mmin": 0.1,
              "parameter_mmax": 10.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.7070000234991312
              ],
              "parameter_unitstyle": 1
            }
          },
          "presentation": 1,
          "presentation_rect": [
            558,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets this band's bandwidth or shelf shape.",
          "annotation_name": "Band 1 Q",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param6",
          "varname": "param6",
          "maxclass": "live.slider",
          "patching_rect": [
            30,
            901,
            120,
            19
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
              "parameter_longname": "Band 2 Frequency",
              "parameter_shortname": "Band 2 Frequency",
              "parameter_type": 0,
              "parameter_mmin": 20.0,
              "parameter_mmax": 20000.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                164.0000025831755
              ],
              "parameter_unitstyle": 3
            }
          },
          "presentation": 1,
          "presentation_rect": [
            445,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the frequency of this band.",
          "annotation_name": "Band 2 Frequency",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param7",
          "varname": "param7",
          "maxclass": "live.slider",
          "patching_rect": [
            180,
            901,
            120,
            19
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
              "parameter_longname": "Band 2 Gain",
              "parameter_shortname": "Band 2 Gain",
              "parameter_type": 0,
              "parameter_mmin": 0.0,
              "parameter_mmax": 12.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.0
              ],
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            502,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the boost sent to this band's saturation stage.",
          "annotation_name": "Band 2 Gain",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param8",
          "varname": "param8",
          "maxclass": "live.slider",
          "patching_rect": [
            330,
            901,
            120,
            19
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
              "parameter_longname": "Band 2 Q",
              "parameter_shortname": "Band 2 Q",
              "parameter_type": 0,
              "parameter_mmin": 0.1,
              "parameter_mmax": 10.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.7070000234991312
              ],
              "parameter_unitstyle": 1
            }
          },
          "presentation": 1,
          "presentation_rect": [
            558,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets this band's bandwidth or shelf shape.",
          "annotation_name": "Band 2 Q",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param12",
          "varname": "param12",
          "maxclass": "live.slider",
          "patching_rect": [
            30,
            967,
            120,
            19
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
              "parameter_longname": "Band 3 Frequency",
              "parameter_shortname": "Band 3 Frequency",
              "parameter_type": 0,
              "parameter_mmin": 20.0,
              "parameter_mmax": 20000.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                632.5000626229526
              ],
              "parameter_unitstyle": 3
            }
          },
          "presentation": 1,
          "presentation_rect": [
            445,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the frequency of this band.",
          "annotation_name": "Band 3 Frequency",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param13",
          "varname": "param13",
          "maxclass": "live.slider",
          "patching_rect": [
            180,
            967,
            120,
            19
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
              "parameter_longname": "Band 3 Gain",
              "parameter_shortname": "Band 3 Gain",
              "parameter_type": 0,
              "parameter_mmin": 0.0,
              "parameter_mmax": 12.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.0
              ],
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            502,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the boost sent to this band's saturation stage.",
          "annotation_name": "Band 3 Gain",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param14",
          "varname": "param14",
          "maxclass": "live.slider",
          "patching_rect": [
            330,
            967,
            120,
            19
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
              "parameter_longname": "Band 3 Q",
              "parameter_shortname": "Band 3 Q",
              "parameter_type": 0,
              "parameter_mmin": 0.1,
              "parameter_mmax": 10.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.7070000234991312
              ],
              "parameter_unitstyle": 1
            }
          },
          "presentation": 1,
          "presentation_rect": [
            558,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets this band's bandwidth or shelf shape.",
          "annotation_name": "Band 3 Q",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param18",
          "varname": "param18",
          "maxclass": "live.slider",
          "patching_rect": [
            30,
            1033,
            120,
            19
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
              "parameter_longname": "Band 4 Frequency",
              "parameter_shortname": "Band 4 Frequency",
              "parameter_type": 0,
              "parameter_mmin": 20.0,
              "parameter_mmax": 20000.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                2459.9995023035603
              ],
              "parameter_unitstyle": 3
            }
          },
          "presentation": 1,
          "presentation_rect": [
            445,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the frequency of this band.",
          "annotation_name": "Band 4 Frequency",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param19",
          "varname": "param19",
          "maxclass": "live.slider",
          "patching_rect": [
            180,
            1033,
            120,
            19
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
              "parameter_longname": "Band 4 Gain",
              "parameter_shortname": "Band 4 Gain",
              "parameter_type": 0,
              "parameter_mmin": 0.0,
              "parameter_mmax": 12.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.0
              ],
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            502,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the boost sent to this band's saturation stage.",
          "annotation_name": "Band 4 Gain",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param20",
          "varname": "param20",
          "maxclass": "live.slider",
          "patching_rect": [
            330,
            1033,
            120,
            19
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
              "parameter_longname": "Band 4 Q",
              "parameter_shortname": "Band 4 Q",
              "parameter_type": 0,
              "parameter_mmin": 0.1,
              "parameter_mmax": 10.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.7070000234991312
              ],
              "parameter_unitstyle": 1
            }
          },
          "presentation": 1,
          "presentation_rect": [
            558,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets this band's bandwidth or shelf shape.",
          "annotation_name": "Band 4 Q",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param24",
          "varname": "param24",
          "maxclass": "live.slider",
          "patching_rect": [
            30,
            1099,
            120,
            19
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
              "parameter_longname": "Band 5 Frequency",
              "parameter_shortname": "Band 5 Frequency",
              "parameter_type": 0,
              "parameter_mmin": 20.0,
              "parameter_mmax": 20000.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                9600.000806923503
              ],
              "parameter_unitstyle": 3
            }
          },
          "presentation": 1,
          "presentation_rect": [
            445,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the frequency of this band.",
          "annotation_name": "Band 5 Frequency",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param25",
          "varname": "param25",
          "maxclass": "live.slider",
          "patching_rect": [
            180,
            1099,
            120,
            19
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
              "parameter_longname": "Band 5 Gain",
              "parameter_shortname": "Band 5 Gain",
              "parameter_type": 0,
              "parameter_mmin": 0.0,
              "parameter_mmax": 12.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.0
              ],
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            502,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets the boost sent to this band's saturation stage.",
          "annotation_name": "Band 5 Gain",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param26",
          "varname": "param26",
          "maxclass": "live.slider",
          "patching_rect": [
            330,
            1099,
            120,
            19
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
              "parameter_longname": "Band 5 Q",
              "parameter_shortname": "Band 5 Q",
              "parameter_type": 0,
              "parameter_mmin": 0.1,
              "parameter_mmax": 10.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.7070000234991312
              ],
              "parameter_unitstyle": 1
            }
          },
          "presentation": 1,
          "presentation_rect": [
            558,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Sets this band's bandwidth or shelf shape.",
          "annotation_name": "Band 5 Q",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param30",
          "varname": "param30",
          "maxclass": "live.slider",
          "patching_rect": [
            30,
            1165,
            120,
            19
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
              "parameter_longname": "Spectre Input",
              "parameter_shortname": "Spectre Input",
              "parameter_type": 0,
              "parameter_mmin": -12.0,
              "parameter_mmax": 12.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.0
              ],
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            445,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Adjusts the level entering Spectre's processing.",
          "annotation_name": "Input",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param31",
          "varname": "param31",
          "maxclass": "live.slider",
          "patching_rect": [
            180,
            1165,
            120,
            19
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
              "parameter_longname": "Spectre Output",
              "parameter_shortname": "Spectre Output",
              "parameter_type": 0,
              "parameter_mmin": -12.0,
              "parameter_mmax": 12.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0.0
              ],
              "parameter_unitstyle": 4
            }
          },
          "presentation": 1,
          "presentation_rect": [
            502,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Adjusts Spectre's internal output level.",
          "annotation_name": "Output",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-param32",
          "varname": "param32",
          "maxclass": "live.slider",
          "patching_rect": [
            330,
            1165,
            120,
            19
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
              "parameter_type": 0,
              "parameter_mmin": 0.0,
              "parameter_mmax": 100.0,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                50.0
              ],
              "parameter_unitstyle": 5
            }
          },
          "presentation": 1,
          "presentation_rect": [
            558,
            56,
            34,
            50
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "shownumber": 0,
          "showname": 0,
          "annotation": "Blends the dry and processed signals.",
          "annotation_name": "Mix",
          "relative": 1
        }
      },
      {
        "box": {
          "id": "sp-face",
          "varname": "face",
          "maxclass": "v8ui",
          "patching_rect": [
            10,
            10,
            610,
            169
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "filename": "spectre-bands-v1.js",
          "background": 1,
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            610,
            169
          ],
          "annotation": "Drag a band to set frequency and gain. Alt/Option-drag adjusts Q. Cmd-drag (Ctrl on Windows) adjusts frequency only. Right-click cycles saturation type. Hold Cmd/Ctrl to cycle backward. Use the Band and Global tabs to switch between selected-band and plug-in-wide settings. In compact view click SPECTRE for the VST3 editor, or the graph or Expand for the full device.",
          "annotation_name": "Spectre"
        }
      },
      {
        "box": {
          "id": "sp-param0ctl",
          "varname": "param0ctl",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            858,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 0"
        }
      },
      {
        "box": {
          "id": "sp-param1ctl",
          "varname": "param1ctl",
          "maxclass": "newobj",
          "patching_rect": [
            180,
            858,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 1"
        }
      },
      {
        "box": {
          "id": "sp-param2ctl",
          "varname": "param2ctl",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            858,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 2"
        }
      },
      {
        "box": {
          "id": "sp-param3",
          "varname": "param3",
          "maxclass": "live.toggle",
          "patching_rect": [
            480,
            835,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 1 On",
              "parameter_shortname": "Band 1 On",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            572,
            29,
            32,
            18
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Switches this band on or off.",
          "annotation_name": "Band 1 On"
        }
      },
      {
        "box": {
          "id": "sp-param3ctl",
          "varname": "param3ctl",
          "maxclass": "newobj",
          "patching_rect": [
            480,
            858,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 3"
        }
      },
      {
        "box": {
          "id": "sp-param4",
          "varname": "param4",
          "maxclass": "live.menu",
          "patching_rect": [
            630,
            835,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 1 Color",
              "parameter_shortname": "Band 1 Color",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Solid",
                "Warm",
                "Tube",
                "Tape",
                "Class B",
                "Diode",
                "Digital",
                "Bit",
                "Rectify",
                "Half Rectify",
                "Clean"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            434,
            137,
            95,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects the saturation type for this band.",
          "annotation_name": "Band 1 Color",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param4ctl",
          "varname": "param4ctl",
          "maxclass": "newobj",
          "patching_rect": [
            630,
            858,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 4"
        }
      },
      {
        "box": {
          "id": "sp-param5",
          "varname": "param5",
          "maxclass": "live.menu",
          "patching_rect": [
            780,
            835,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 1 Processing",
              "parameter_shortname": "Band 1 Processing",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 4,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Stereo",
                "Left",
                "Right",
                "Mid",
                "Side"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            533,
            137,
            70,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects which stereo or mid/side channel this band processes.",
          "annotation_name": "Band 1 Processing",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param5ctl",
          "varname": "param5ctl",
          "maxclass": "newobj",
          "patching_rect": [
            780,
            858,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 5"
        }
      },
      {
        "box": {
          "id": "sp-param6ctl",
          "varname": "param6ctl",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            924,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 6"
        }
      },
      {
        "box": {
          "id": "sp-param7ctl",
          "varname": "param7ctl",
          "maxclass": "newobj",
          "patching_rect": [
            180,
            924,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 7"
        }
      },
      {
        "box": {
          "id": "sp-param8ctl",
          "varname": "param8ctl",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            924,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 8"
        }
      },
      {
        "box": {
          "id": "sp-param9",
          "varname": "param9",
          "maxclass": "live.toggle",
          "patching_rect": [
            480,
            901,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 2 On",
              "parameter_shortname": "Band 2 On",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            572,
            29,
            32,
            18
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Switches this band on or off.",
          "annotation_name": "Band 2 On"
        }
      },
      {
        "box": {
          "id": "sp-param9ctl",
          "varname": "param9ctl",
          "maxclass": "newobj",
          "patching_rect": [
            480,
            924,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 9"
        }
      },
      {
        "box": {
          "id": "sp-param10",
          "varname": "param10",
          "maxclass": "live.menu",
          "patching_rect": [
            630,
            901,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 2 Color",
              "parameter_shortname": "Band 2 Color",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Solid",
                "Warm",
                "Tube",
                "Tape",
                "Class B",
                "Diode",
                "Digital",
                "Bit",
                "Rectify",
                "Half Rectify",
                "Clean"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            434,
            137,
            95,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects the saturation type for this band.",
          "annotation_name": "Band 2 Color",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param10ctl",
          "varname": "param10ctl",
          "maxclass": "newobj",
          "patching_rect": [
            630,
            924,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 10"
        }
      },
      {
        "box": {
          "id": "sp-param11",
          "varname": "param11",
          "maxclass": "live.menu",
          "patching_rect": [
            780,
            901,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 2 Processing",
              "parameter_shortname": "Band 2 Processing",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 4,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Stereo",
                "Left",
                "Right",
                "Mid",
                "Side"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            533,
            137,
            70,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects which stereo or mid/side channel this band processes.",
          "annotation_name": "Band 2 Processing",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param11ctl",
          "varname": "param11ctl",
          "maxclass": "newobj",
          "patching_rect": [
            780,
            924,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 11"
        }
      },
      {
        "box": {
          "id": "sp-param12ctl",
          "varname": "param12ctl",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            990,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 12"
        }
      },
      {
        "box": {
          "id": "sp-param13ctl",
          "varname": "param13ctl",
          "maxclass": "newobj",
          "patching_rect": [
            180,
            990,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 13"
        }
      },
      {
        "box": {
          "id": "sp-param14ctl",
          "varname": "param14ctl",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            990,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 14"
        }
      },
      {
        "box": {
          "id": "sp-param15",
          "varname": "param15",
          "maxclass": "live.toggle",
          "patching_rect": [
            480,
            967,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 3 On",
              "parameter_shortname": "Band 3 On",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            572,
            29,
            32,
            18
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Switches this band on or off.",
          "annotation_name": "Band 3 On"
        }
      },
      {
        "box": {
          "id": "sp-param15ctl",
          "varname": "param15ctl",
          "maxclass": "newobj",
          "patching_rect": [
            480,
            990,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 15"
        }
      },
      {
        "box": {
          "id": "sp-param16",
          "varname": "param16",
          "maxclass": "live.menu",
          "patching_rect": [
            630,
            967,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 3 Color",
              "parameter_shortname": "Band 3 Color",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Solid",
                "Warm",
                "Tube",
                "Tape",
                "Class B",
                "Diode",
                "Digital",
                "Bit",
                "Rectify",
                "Half Rectify",
                "Clean"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            434,
            137,
            95,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects the saturation type for this band.",
          "annotation_name": "Band 3 Color",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param16ctl",
          "varname": "param16ctl",
          "maxclass": "newobj",
          "patching_rect": [
            630,
            990,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 16"
        }
      },
      {
        "box": {
          "id": "sp-param17",
          "varname": "param17",
          "maxclass": "live.menu",
          "patching_rect": [
            780,
            967,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 3 Processing",
              "parameter_shortname": "Band 3 Processing",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 4,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Stereo",
                "Left",
                "Right",
                "Mid",
                "Side"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            533,
            137,
            70,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects which stereo or mid/side channel this band processes.",
          "annotation_name": "Band 3 Processing",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param17ctl",
          "varname": "param17ctl",
          "maxclass": "newobj",
          "patching_rect": [
            780,
            990,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 17"
        }
      },
      {
        "box": {
          "id": "sp-param18ctl",
          "varname": "param18ctl",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            1056,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 18"
        }
      },
      {
        "box": {
          "id": "sp-param19ctl",
          "varname": "param19ctl",
          "maxclass": "newobj",
          "patching_rect": [
            180,
            1056,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 19"
        }
      },
      {
        "box": {
          "id": "sp-param20ctl",
          "varname": "param20ctl",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            1056,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 20"
        }
      },
      {
        "box": {
          "id": "sp-param21",
          "varname": "param21",
          "maxclass": "live.toggle",
          "patching_rect": [
            480,
            1033,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 4 On",
              "parameter_shortname": "Band 4 On",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            572,
            29,
            32,
            18
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Switches this band on or off.",
          "annotation_name": "Band 4 On"
        }
      },
      {
        "box": {
          "id": "sp-param21ctl",
          "varname": "param21ctl",
          "maxclass": "newobj",
          "patching_rect": [
            480,
            1056,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 21"
        }
      },
      {
        "box": {
          "id": "sp-param22",
          "varname": "param22",
          "maxclass": "live.menu",
          "patching_rect": [
            630,
            1033,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 4 Color",
              "parameter_shortname": "Band 4 Color",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Solid",
                "Warm",
                "Tube",
                "Tape",
                "Class B",
                "Diode",
                "Digital",
                "Bit",
                "Rectify",
                "Half Rectify",
                "Clean"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            434,
            137,
            95,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects the saturation type for this band.",
          "annotation_name": "Band 4 Color",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param22ctl",
          "varname": "param22ctl",
          "maxclass": "newobj",
          "patching_rect": [
            630,
            1056,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 22"
        }
      },
      {
        "box": {
          "id": "sp-param23",
          "varname": "param23",
          "maxclass": "live.menu",
          "patching_rect": [
            780,
            1033,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 4 Processing",
              "parameter_shortname": "Band 4 Processing",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 4,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Stereo",
                "Left",
                "Right",
                "Mid",
                "Side"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            533,
            137,
            70,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects which stereo or mid/side channel this band processes.",
          "annotation_name": "Band 4 Processing",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param23ctl",
          "varname": "param23ctl",
          "maxclass": "newobj",
          "patching_rect": [
            780,
            1056,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 23"
        }
      },
      {
        "box": {
          "id": "sp-param24ctl",
          "varname": "param24ctl",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            1122,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 24"
        }
      },
      {
        "box": {
          "id": "sp-param25ctl",
          "varname": "param25ctl",
          "maxclass": "newobj",
          "patching_rect": [
            180,
            1122,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 25"
        }
      },
      {
        "box": {
          "id": "sp-param26ctl",
          "varname": "param26ctl",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            1122,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 26"
        }
      },
      {
        "box": {
          "id": "sp-param27",
          "varname": "param27",
          "maxclass": "live.toggle",
          "patching_rect": [
            480,
            1099,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 5 On",
              "parameter_shortname": "Band 5 On",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            572,
            29,
            32,
            18
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Switches this band on or off.",
          "annotation_name": "Band 5 On"
        }
      },
      {
        "box": {
          "id": "sp-param27ctl",
          "varname": "param27ctl",
          "maxclass": "newobj",
          "patching_rect": [
            480,
            1122,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 27"
        }
      },
      {
        "box": {
          "id": "sp-param28",
          "varname": "param28",
          "maxclass": "live.menu",
          "patching_rect": [
            630,
            1099,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 5 Color",
              "parameter_shortname": "Band 5 Color",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 10,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Solid",
                "Warm",
                "Tube",
                "Tape",
                "Class B",
                "Diode",
                "Digital",
                "Bit",
                "Rectify",
                "Half Rectify",
                "Clean"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            434,
            137,
            95,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects the saturation type for this band.",
          "annotation_name": "Band 5 Color",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param28ctl",
          "varname": "param28ctl",
          "maxclass": "newobj",
          "patching_rect": [
            630,
            1122,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 28"
        }
      },
      {
        "box": {
          "id": "sp-param29",
          "varname": "param29",
          "maxclass": "live.menu",
          "patching_rect": [
            780,
            1099,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Band 5 Processing",
              "parameter_shortname": "Band 5 Processing",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 4,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Stereo",
                "Left",
                "Right",
                "Mid",
                "Side"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            533,
            137,
            70,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Selects which stereo or mid/side channel this band processes.",
          "annotation_name": "Band 5 Processing",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param29ctl",
          "varname": "param29ctl",
          "maxclass": "newobj",
          "patching_rect": [
            780,
            1122,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 29"
        }
      },
      {
        "box": {
          "id": "sp-param30ctl",
          "varname": "param30ctl",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            1188,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 30"
        }
      },
      {
        "box": {
          "id": "sp-param31ctl",
          "varname": "param31ctl",
          "maxclass": "newobj",
          "patching_rect": [
            180,
            1188,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 31"
        }
      },
      {
        "box": {
          "id": "sp-param32ctl",
          "varname": "param32ctl",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            1188,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 32"
        }
      },
      {
        "box": {
          "id": "sp-param33",
          "varname": "param33",
          "maxclass": "live.menu",
          "patching_rect": [
            480,
            1165,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Input Compensation",
              "parameter_shortname": "Input Compensation",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "sp-param33ctl",
          "varname": "param33ctl",
          "maxclass": "newobj",
          "patching_rect": [
            480,
            1188,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 33"
        }
      },
      {
        "box": {
          "id": "sp-param34",
          "varname": "param34",
          "maxclass": "live.menu",
          "patching_rect": [
            630,
            1165,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Quality",
              "parameter_shortname": "Quality",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 2,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Normal",
                "Good",
                "Best"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            434,
            137,
            95,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Sets oversampling to Normal (1x), Good (4x) or Best (16x).",
          "annotation_name": "Quality",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param34ctl",
          "varname": "param34ctl",
          "maxclass": "newobj",
          "patching_rect": [
            630,
            1188,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 34"
        }
      },
      {
        "box": {
          "id": "sp-param35",
          "varname": "param35",
          "maxclass": "live.toggle",
          "patching_rect": [
            780,
            1165,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "De-Emphasis",
              "parameter_shortname": "De-Emphasis",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                1
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Disabled",
                "Enabled"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            531,
            29,
            72,
            18
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Switches Spectre’s de-emphasis on or off.",
          "annotation_name": "De-Emphasis"
        }
      },
      {
        "box": {
          "id": "sp-param35ctl",
          "varname": "param35ctl",
          "maxclass": "newobj",
          "patching_rect": [
            780,
            1188,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 35"
        }
      },
      {
        "box": {
          "id": "sp-param36",
          "varname": "param36",
          "maxclass": "live.menu",
          "patching_rect": [
            30,
            1231,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Mode",
              "parameter_shortname": "Mode",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 2,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Subtle",
                "Medium",
                "Aggressive"
              ]
            }
          },
          "presentation": 1,
          "presentation_rect": [
            533,
            137,
            70,
            19
          ],
          "hidden": 1,
          "jspainterfile": "wrapper-transparent.js",
          "annotation": "Sets the saturation mode to Subtle, Medium or Aggressive.",
          "annotation_name": "Mode",
          "fontsize": 12.0
        }
      },
      {
        "box": {
          "id": "sp-param36ctl",
          "varname": "param36ctl",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            1254,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 36"
        }
      },
      {
        "box": {
          "id": "sp-param37",
          "varname": "param37",
          "maxclass": "live.menu",
          "patching_rect": [
            180,
            1231,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Processing",
              "parameter_shortname": "Processing",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 4,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Stereo",
                "Left",
                "Right",
                "Mid",
                "Side"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "sp-param37ctl",
          "varname": "param37ctl",
          "maxclass": "newobj",
          "patching_rect": [
            180,
            1254,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 37"
        }
      },
      {
        "box": {
          "id": "sp-param38",
          "varname": "param38",
          "maxclass": "live.menu",
          "patching_rect": [
            330,
            1231,
            120,
            19
          ],
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "int",
            "",
            "float"
          ],
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Spectre Bypass",
              "parameter_shortname": "Spectre Bypass",
              "parameter_type": 2,
              "parameter_mmin": 0,
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_unitstyle": 0,
              "parameter_enum": [
                "Off",
                "On"
              ]
            }
          }
        }
      },
      {
        "box": {
          "id": "sp-param38ctl",
          "varname": "param38ctl",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            1254,
            115,
            19
          ],
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "text": "prepend control 38"
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "sp-param0",
            0
          ],
          "destination": [
            "sp-param0ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param0ctl",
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
            "sp-param1",
            0
          ],
          "destination": [
            "sp-param1ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param1ctl",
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
            "sp-param2",
            0
          ],
          "destination": [
            "sp-param2ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param2ctl",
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
            "sp-param3",
            0
          ],
          "destination": [
            "sp-param3ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param3ctl",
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
            "sp-param4",
            0
          ],
          "destination": [
            "sp-param4ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param4ctl",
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
            "sp-param5",
            0
          ],
          "destination": [
            "sp-param5ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param5ctl",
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
            "sp-param6",
            0
          ],
          "destination": [
            "sp-param6ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param6ctl",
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
            "sp-param7",
            0
          ],
          "destination": [
            "sp-param7ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param7ctl",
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
            "sp-param8",
            0
          ],
          "destination": [
            "sp-param8ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param8ctl",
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
            "sp-param9",
            0
          ],
          "destination": [
            "sp-param9ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param9ctl",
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
            "sp-param10",
            0
          ],
          "destination": [
            "sp-param10ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param10ctl",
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
            "sp-param11",
            0
          ],
          "destination": [
            "sp-param11ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param11ctl",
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
            "sp-param12",
            0
          ],
          "destination": [
            "sp-param12ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param12ctl",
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
            "sp-param13",
            0
          ],
          "destination": [
            "sp-param13ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param13ctl",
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
            "sp-param14",
            0
          ],
          "destination": [
            "sp-param14ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param14ctl",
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
            "sp-param15",
            0
          ],
          "destination": [
            "sp-param15ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param15ctl",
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
            "sp-param16",
            0
          ],
          "destination": [
            "sp-param16ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param16ctl",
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
            "sp-param17",
            0
          ],
          "destination": [
            "sp-param17ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param17ctl",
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
            "sp-param18",
            0
          ],
          "destination": [
            "sp-param18ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param18ctl",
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
            "sp-param19",
            0
          ],
          "destination": [
            "sp-param19ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param19ctl",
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
            "sp-param20",
            0
          ],
          "destination": [
            "sp-param20ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param20ctl",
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
            "sp-param21",
            0
          ],
          "destination": [
            "sp-param21ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param21ctl",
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
            "sp-param22",
            0
          ],
          "destination": [
            "sp-param22ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param22ctl",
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
            "sp-param23",
            0
          ],
          "destination": [
            "sp-param23ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param23ctl",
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
            "sp-param24",
            0
          ],
          "destination": [
            "sp-param24ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param24ctl",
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
            "sp-param25",
            0
          ],
          "destination": [
            "sp-param25ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param25ctl",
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
            "sp-param26",
            0
          ],
          "destination": [
            "sp-param26ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param26ctl",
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
            "sp-param27",
            0
          ],
          "destination": [
            "sp-param27ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param27ctl",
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
            "sp-param28",
            0
          ],
          "destination": [
            "sp-param28ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param28ctl",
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
            "sp-param29",
            0
          ],
          "destination": [
            "sp-param29ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param29ctl",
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
            "sp-param30",
            0
          ],
          "destination": [
            "sp-param30ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param30ctl",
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
            "sp-param31",
            0
          ],
          "destination": [
            "sp-param31ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param31ctl",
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
            "sp-param32",
            0
          ],
          "destination": [
            "sp-param32ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param32ctl",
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
            "sp-param33",
            0
          ],
          "destination": [
            "sp-param33ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param33ctl",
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
            "sp-param34",
            0
          ],
          "destination": [
            "sp-param34ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param34ctl",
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
            "sp-param35",
            0
          ],
          "destination": [
            "sp-param35ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param35ctl",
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
            "sp-param36",
            0
          ],
          "destination": [
            "sp-param36ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param36ctl",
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
            "sp-param37",
            0
          ],
          "destination": [
            "sp-param37ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param37ctl",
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
            "sp-param38",
            0
          ],
          "destination": [
            "sp-param38ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sp-param38ctl",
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
      "sp-param0": [
        "Band 1 Frequency",
        "Band 1 Frequency",
        0
      ],
      "sp-param1": [
        "Band 1 Gain",
        "Band 1 Gain",
        0
      ],
      "sp-param2": [
        "Band 1 Q",
        "Band 1 Q",
        0
      ],
      "sp-param3": [
        "Band 1 On",
        "Band 1 On",
        0
      ],
      "sp-param4": [
        "Band 1 Color",
        "Band 1 Color",
        0
      ],
      "sp-param5": [
        "Band 1 Processing",
        "Band 1 Processing",
        0
      ],
      "sp-param6": [
        "Band 2 Frequency",
        "Band 2 Frequency",
        0
      ],
      "sp-param7": [
        "Band 2 Gain",
        "Band 2 Gain",
        0
      ],
      "sp-param8": [
        "Band 2 Q",
        "Band 2 Q",
        0
      ],
      "sp-param9": [
        "Band 2 On",
        "Band 2 On",
        0
      ],
      "sp-param10": [
        "Band 2 Color",
        "Band 2 Color",
        0
      ],
      "sp-param11": [
        "Band 2 Processing",
        "Band 2 Processing",
        0
      ],
      "sp-param12": [
        "Band 3 Frequency",
        "Band 3 Frequency",
        0
      ],
      "sp-param13": [
        "Band 3 Gain",
        "Band 3 Gain",
        0
      ],
      "sp-param14": [
        "Band 3 Q",
        "Band 3 Q",
        0
      ],
      "sp-param15": [
        "Band 3 On",
        "Band 3 On",
        0
      ],
      "sp-param16": [
        "Band 3 Color",
        "Band 3 Color",
        0
      ],
      "sp-param17": [
        "Band 3 Processing",
        "Band 3 Processing",
        0
      ],
      "sp-param18": [
        "Band 4 Frequency",
        "Band 4 Frequency",
        0
      ],
      "sp-param19": [
        "Band 4 Gain",
        "Band 4 Gain",
        0
      ],
      "sp-param20": [
        "Band 4 Q",
        "Band 4 Q",
        0
      ],
      "sp-param21": [
        "Band 4 On",
        "Band 4 On",
        0
      ],
      "sp-param22": [
        "Band 4 Color",
        "Band 4 Color",
        0
      ],
      "sp-param23": [
        "Band 4 Processing",
        "Band 4 Processing",
        0
      ],
      "sp-param24": [
        "Band 5 Frequency",
        "Band 5 Frequency",
        0
      ],
      "sp-param25": [
        "Band 5 Gain",
        "Band 5 Gain",
        0
      ],
      "sp-param26": [
        "Band 5 Q",
        "Band 5 Q",
        0
      ],
      "sp-param27": [
        "Band 5 On",
        "Band 5 On",
        0
      ],
      "sp-param28": [
        "Band 5 Color",
        "Band 5 Color",
        0
      ],
      "sp-param29": [
        "Band 5 Processing",
        "Band 5 Processing",
        0
      ],
      "sp-param30": [
        "Spectre Input",
        "Spectre Input",
        0
      ],
      "sp-param31": [
        "Spectre Output",
        "Spectre Output",
        0
      ],
      "sp-param32": [
        "Mix",
        "Mix",
        0
      ],
      "sp-param33": [
        "Input Compensation",
        "Input Compensation",
        0
      ],
      "sp-param34": [
        "Quality",
        "Quality",
        0
      ],
      "sp-param35": [
        "De-Emphasis",
        "De-Emphasis",
        0
      ],
      "sp-param36": [
        "Mode",
        "Mode",
        0
      ],
      "sp-param37": [
        "Processing",
        "Processing",
        0
      ],
      "sp-param38": [
        "Spectre Bypass",
        "Spectre Bypass",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Global",
          "parameters": [
            "Drive",
            "Output Trim",
            "Quality",
            "De-Emphasis",
            "Spectre Input",
            "Spectre Output",
            "Mix",
            "Mode"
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
          "name": "Band 1",
          "parameters": [
            "Band 1 Frequency",
            "Band 1 Gain",
            "Band 1 Q",
            "Band 1 On",
            "Band 1 Color",
            "Band 1 Processing",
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
        "2": {
          "index": 2,
          "name": "Band 2",
          "parameters": [
            "Band 2 Frequency",
            "Band 2 Gain",
            "Band 2 Q",
            "Band 2 On",
            "Band 2 Color",
            "Band 2 Processing",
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
        "3": {
          "index": 3,
          "name": "Band 3",
          "parameters": [
            "Band 3 Frequency",
            "Band 3 Gain",
            "Band 3 Q",
            "Band 3 On",
            "Band 3 Color",
            "Band 3 Processing",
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
        "4": {
          "index": 4,
          "name": "Band 4",
          "parameters": [
            "Band 4 Frequency",
            "Band 4 Gain",
            "Band 4 Q",
            "Band 4 On",
            "Band 4 Color",
            "Band 4 Processing",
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
        "5": {
          "index": 5,
          "name": "Band 5",
          "parameters": [
            "Band 5 Frequency",
            "Band 5 Gain",
            "Band 5 Q",
            "Band 5 On",
            "Band 5 Color",
            "Band 5 Processing",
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
        "6": {
          "index": 6,
          "name": "Routing",
          "parameters": [
            "Drive Link",
            "Input Compensation",
            "Processing",
            "Spectre Bypass",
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
      }
    }
  }
}
