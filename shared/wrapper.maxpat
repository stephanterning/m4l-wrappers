{
  "patcher": {
    "fileversion": 1,
    "appversion": {
      "major": 9,
      "minor": 2,
      "revision": 1,
      "architecture": "x64",
      "modernui": 1
    },
    "classnamespace": "box",
    "rect": [
      134.0,
      164.0,
      658,
      169.0
    ],
    "openrect": [
      0.0,
      0.0,
      658,
      169.0
    ],
    "openrectmode": 0,
    "openinpresentation": 1,
    "default_fontsize": 10.0,
    "default_fontname": "Arial Bold",
    "gridsize": [
      8.0,
      8.0
    ],
    "boxanimatetime": 500,
    "devicewidth": 658,
    "description": "Shared VST3 wrapper",
    "digest": "Wrapper",
    "tags": "VST3",
    "boxes": [
      {
        "box": {
          "id": "deltaListen",
          "varname": "deltaListen",
          "maxclass": "live.text",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "appearance": 0,
          "mode": 1,
          "fontsize": 11.0,
          "activebgoncolor": [
            0.278431,
            0.411765,
            0.694118,
            1.0
          ],
          "activetextoncolor": [
            0.094118,
            0.129412,
            0.2,
            1.0
          ],
          "text": "Δ",
          "texton": "Δ",
          "patching_rect": [
            145.0,
            660.0,
            23.0,
            15.0
          ],
          "presentation": 1,
          "presentation_rect": [
            629,
            9,
            23,
            15
          ],
          "saved_attribute_attributes": {
            "activebgoncolor": {
              "expression": ""
            },
            "activetextoncolor": {
              "expression": ""
            },
            "valueof": {
              "parameter_enum": [
                "Off",
                "On"
              ],
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Delta Listen",
              "parameter_mmax": 1,
              "parameter_order": 1,
              "parameter_shortname": "Delta Listen",
              "parameter_type": 2,
              "parameter_modmode": 0
            }
          },
          "annotation": "Auditions the difference between the plug-in’s input and output. Post Gain controls audition level.",
          "annotation_name": "Delta Listen",
          "automation": "Off",
          "automationon": "On"
        }
      },
      {
        "box": {
          "id": "deltaListenCtl",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            145.0,
            687.0,
            106.0,
            20.0
          ],
          "text": "prepend audition"
        }
      },
      {
        "box": {
          "id": "warning-overlay",
          "varname": "warningOverlay",
          "maxclass": "v8ui",
          "filename": "wrapper-warning-overlay.js",
          "numinlets": 1,
          "numoutlets": 0,
          "outlettype": [],
          "jsarguments": [
            0.2066869300911854,
            0.48632218844984804,
            1
          ],
          "presentation": 1,
          "presentation_rect": [
            0,
            0,
            658,
            169.0
          ],
          "patching_rect": [
            10,
            1100,
            658,
            169.0
          ],
          "annotation": "If the plug-in is unavailable, check the VST3 installation and reopen this Live Set to restore your settings.",
          "annotation_name": "Plug-in status"
        }
      },
      {
        "box": {
          "id": "ox-face",
          "varname": "face",
          "maxclass": "newobj",
          "text": "pass",
          "numinlets": 1,
          "numoutlets": 1,
          "patching_rect": [
            12,
            12,
            320,
            169
          ],
          "presentation": 1,
          "presentation_rect": [
            136,
            0,
            320,
            169
          ]
        }
      },
      {
        "box": {
          "id": "ox-in",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "signal",
            "signal"
          ],
          "patching_rect": [
            15.0,
            320.0,
            70.0,
            20.0
          ],
          "text": "plugin~",
          "varname": "in"
        }
      },
      {
        "box": {
          "id": "ox-out",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 2,
          "outlettype": [
            "signal",
            "signal"
          ],
          "patching_rect": [
            15.0,
            475.0,
            75.0,
            20.0
          ],
          "text": "plugout~",
          "varname": "out"
        }
      },
      {
        "box": {
          "filename": "none",
          "fontface": 0,
          "fontname": "<Monospaced>",
          "fontsize": 10.0,
          "id": "ox-ctrl",
          "maxclass": "v8.codebox",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "patching_rect": [
            350.0,
            319.0,
            300.0,
            114.0
          ],
          "saved_object_attributes": {
            "parameter_enable": 0
          },
          "varname": "ctrl"
        }
      },
      {
        "box": {
          "appearance": 3,
          "id": "ox-preDrive",
          "maxclass": "live.dial",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            59.0,
            110.0,
            62.0,
            63.0
          ],
          "presentation": 1,
          "presentation_rect": [
            65.5,
            51.0,
            62.0,
            63.0
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0.0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Pre Gain",
              "parameter_mmax": 24.0,
              "parameter_mmin": -24.0,
              "parameter_modmode": 0,
              "parameter_shortname": "Pre Gain",
              "parameter_type": 0,
              "parameter_unitstyle": 4
            }
          },
          "varname": "preDrive",
          "annotation": "Adjusts the level going into the plug-in. Increasing Pre Gain can drive the plug-in harder.",
          "annotation_name": "Pre Gain"
        }
      },
      {
        "box": {
          "id": "ox-preDrivectl",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            59.0,
            726.0,
            137.0,
            20.0
          ],
          "text": "prepend drive",
          "varname": "preDrivectl"
        }
      },
      {
        "box": {
          "appearance": 3,
          "id": "ox-postOutput",
          "maxclass": "live.dial",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            444.0,
            110.0,
            62.0,
            63.0
          ],
          "presentation": 1,
          "presentation_rect": [
            465.5,
            51.0,
            62.0,
            63.0
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_initial": [
                0.0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Post Gain",
              "parameter_mmax": 24.0,
              "parameter_mmin": -24.0,
              "parameter_modmode": 0,
              "parameter_shortname": "Post Gain",
              "parameter_type": 0,
              "parameter_unitstyle": 4
            }
          },
          "varname": "postOutput",
          "annotation": "Adjusts the level after the plug-in, independently of Output compensation.",
          "annotation_name": "Post Gain"
        }
      },
      {
        "box": {
          "id": "ox-postOutputctl",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            444.0,
            726.0,
            137.0,
            20.0
          ],
          "text": "prepend outputTrim",
          "varname": "postOutputctl"
        }
      },
      {
        "box": {
          "appearance": 1,
          "fontsize": 9.0,
          "id": "ox-driveLink",
          "maxclass": "live.text",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "patching_rect": [
            59.0,
            117.0,
            40.0,
            14.0
          ],
          "presentation": 1,
          "presentation_rect": [
            88.5,
            128.0,
            16.0,
            15.0
          ],
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": [
                "Off",
                "On"
              ],
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Drive Link",
              "parameter_mmax": 1,
              "parameter_modmode": 0,
              "parameter_shortname": "Compensate output",
              "parameter_type": 2
            }
          },
          "text": "",
          "texton": "",
          "varname": "driveLink",
          "annotation": "Offsets Pre Gain after the plug-in. For example, +6 dB of Pre Gain adds −6 dB after the plug-in. Post Gain stays independently adjustable.",
          "annotation_name": "Compensate output"
        }
      },
      {
        "box": {
          "fontsize": 9.0,
          "id": "ox-match0",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.text",
          "mode": 1,
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "patching_rect": [
            701.0,
            475.0,
            65.0,
            20.0
          ],
          "presentation": 1,
          "presentation_rect": [
            598.0,
            43.0,
            54.0,
            20.0
          ],
          "text": "Gain match",
          "texton": "Gain match",
          "varname": "match0",
          "annotation": "Match output to input short-term LUFS",
          "annotation_name": "Gain match · Short-term LUFS",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": [
                "Off",
                "On"
              ],
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Gain Match LUFS",
              "parameter_mmax": 1,
              "parameter_modmode": 0,
              "parameter_shortname": "Match LUFS",
              "parameter_type": 2
            }
          }
        }
      },
      {
        "box": {
          "fontsize": 9.0,
          "id": "ox-match1",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.text",
          "mode": 1,
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "patching_rect": [
            701.0,
            505.0,
            65.0,
            20.0
          ],
          "presentation": 1,
          "presentation_rect": [
            598.0,
            85.0,
            54.0,
            20.0
          ],
          "text": "Gain match",
          "texton": "Gain match",
          "varname": "match1",
          "annotation": "Match output to input RMS",
          "annotation_name": "Gain match · RMS",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": [
                "Off",
                "On"
              ],
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Gain Match RMS",
              "parameter_mmax": 1,
              "parameter_modmode": 0,
              "parameter_shortname": "Match RMS",
              "parameter_type": 2
            }
          }
        }
      },
      {
        "box": {
          "fontsize": 9.0,
          "id": "ox-match2",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.text",
          "mode": 1,
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 1,
          "patching_rect": [
            701.0,
            535.0,
            65.0,
            20.0
          ],
          "presentation": 1,
          "presentation_rect": [
            598.0,
            127.0,
            54.0,
            20.0
          ],
          "text": "Gain match",
          "texton": "Gain match",
          "varname": "match2",
          "annotation": "Match output to input sample peak",
          "annotation_name": "Gain match · Sample peak",
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_enum": [
                "Off",
                "On"
              ],
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Gain Match Peak",
              "parameter_mmax": 1,
              "parameter_modmode": 0,
              "parameter_shortname": "Match Peak",
              "parameter_type": 2
            }
          }
        }
      },
      {
        "box": {
          "id": "compensateOutputLabel",
          "varname": "compensateOutputLabel",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            59.0,
            136.0,
            106.0,
            16.0
          ],
          "presentation": 1,
          "presentation_rect": [
            60.5,
            145.0,
            72,
            16.0
          ],
          "annotation": "Offsets Pre Gain after the plug-in. For example, +6 dB of Pre Gain adds −6 dB after the plug-in. Post Gain stays independently adjustable.",
          "annotation_name": "Compensate output",
          "text": "Compensate",
          "fontname": "Arial",
          "fontsize": 9.0,
          "textjustification": 1,
          "textcolor": [
            0.82,
            0.82,
            0.82,
            1.0
          ],
          "bgcolor": [
            0.0,
            0.0,
            0.0,
            0.0
          ]
        }
      },
      {
        "box": {
          "id": "compensationLabel",
          "varname": "compensationLabel",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            450.0,
            178.0,
            106.0,
            16.0
          ],
          "presentation": 1,
          "presentation_rect": [
            460.5,
            145.0,
            72,
            16.0
          ],
          "annotation": "Shows how much gain the compensation adds after the plug-in, in addition to Post Gain. It is the opposite of Pre Gain when enabled and 0 dB when disabled.",
          "annotation_name": "Output compensation",
          "text": "Compensation",
          "fontname": "Arial",
          "fontsize": 9.0,
          "textjustification": 1,
          "textcolor": [
            0.82,
            0.82,
            0.82,
            0.55
          ],
          "bgcolor": [
            0.0,
            0.0,
            0.0,
            0.0
          ]
        }
      },
      {
        "box": {
          "id": "compensationReadout",
          "varname": "compensationReadout",
          "maxclass": "comment",
          "numinlets": 1,
          "numoutlets": 0,
          "patching_rect": [
            450.0,
            196.0,
            62.0,
            16.0
          ],
          "presentation": 1,
          "presentation_rect": [
            460.5,
            128.0,
            72,
            16.0
          ],
          "annotation": "Shows how much gain the compensation adds after the plug-in, in addition to Post Gain. It is the opposite of Pre Gain when enabled and 0 dB when disabled.",
          "annotation_name": "Output compensation",
          "text": "0.0 dB",
          "fontname": "Arial",
          "fontsize": 9.0,
          "textjustification": 1,
          "textcolor": [
            0.82,
            0.82,
            0.82,
            0.55
          ],
          "bgcolor": [
            0.0,
            0.0,
            0.0,
            0.0
          ]
        }
      },
      {
        "box": {
          "id": "ox-driveLinkCtl",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            299.0,
            726.0,
            156.0,
            20.0
          ],
          "text": "prepend driveLinkChanged",
          "varname": "driveLinkCtl"
        }
      },
      {
        "box": {
          "background": 1,
          "filename": "wrapper-meter.js",
          "id": "ox-inputMeter",
          "jsarguments": [
            0
          ],
          "maxclass": "jsui",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "parameter_enable": 0,
          "patching_rect": [
            12.0,
            12.0,
            56.0,
            169.0
          ],
          "presentation": 1,
          "presentation_rect": [
            0.0,
            0.0,
            56.0,
            169.0
          ],
          "varname": "inputMeter",
          "annotation": "Short-term LUFS, RMS and sample peak (dBFS). Click to reset both meters.",
          "annotation_name": "Input meter"
        }
      },
      {
        "box": {
          "background": 1,
          "filename": "wrapper-meter.js",
          "id": "ox-outputMeter",
          "jsarguments": [
            1
          ],
          "maxclass": "jsui",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "parameter_enable": 0,
          "patching_rect": [
            521.0,
            12.0,
            120.0,
            169.0
          ],
          "presentation": 1,
          "presentation_rect": [
            537.0,
            0.0,
            120.0,
            169.0
          ],
          "varname": "outputMeter",
          "annotation": "Short-term LUFS, RMS and sample peak (dBFS). Click to reset both meters.",
          "annotation_name": "Output meter"
        }
      },
      {
        "box": {
          "id": "ox-match0ctl",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            771.0,
            475.0,
            105.0,
            20.0
          ],
          "text": "gainmatch 0",
          "varname": "match0ctl"
        }
      },
      {
        "box": {
          "id": "ox-match1ctl",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            771.0,
            505.0,
            105.0,
            20.0
          ],
          "text": "gainmatch 1",
          "varname": "match1ctl"
        }
      },
      {
        "box": {
          "id": "ox-match2ctl",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            771.0,
            535.0,
            105.0,
            20.0
          ],
          "text": "gainmatch 2",
          "varname": "match2ctl"
        }
      },
      {
        "box": {
          "id": "ox-theme",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "list",
            "bang"
          ],
          "patching_rect": [
            690.0,
            699.0,
            149.0,
            20.0
          ],
          "text": "themecolor live_lcd_bg",
          "varname": "theme"
        }
      },
      {
        "box": {
          "id": "ox-redraw",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            842.0,
            699.0,
            60.0,
            20.0
          ],
          "text": "theme",
          "varname": "redraw"
        }
      },
      {
        "box": {
          "id": "ox-alert",
          "maxclass": "newobj",
          "numinlets": 2,
          "numoutlets": 3,
          "outlettype": [
            "",
            "bang",
            "bang"
          ],
          "patching_rect": [
            550.0,
            440.0,
            260.0,
            20.0
          ],
          "text": "dialog \"VST3\" @mode 1",
          "varname": "alert"
        }
      },
      {
        "box": {
          "id": "ox-init",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "bang",
            "int",
            "int"
          ],
          "patching_rect": [
            780.0,
            380.0,
            110.0,
            20.0
          ],
          "text": "live.thisdevice",
          "varname": "init"
        }
      },
      {
        "box": {
          "id": "ox-low",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            780.0,
            381.0,
            110.0,
            20.0
          ],
          "text": "deferlow",
          "varname": "low"
        }
      },
      {
        "box": {
          "id": "ox-end",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "bang"
          ],
          "patching_rect": [
            780.0,
            382.0,
            110.0,
            20.0
          ],
          "text": "freebang",
          "varname": "end"
        }
      },
      {
        "box": {
          "id": "ox-go",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            890.0,
            373.0,
            93.0,
            20.0
          ],
          "text": "initialized",
          "varname": "go"
        }
      },
      {
        "box": {
          "id": "ox-finish",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            890.0,
            374.0,
            93.0,
            20.0
          ],
          "text": "cleanup",
          "varname": "finish"
        }
      },
      {
        "box": {
          "id": "maxPlugin",
          "varname": "maxPlugin",
          "maxclass": "newobj",
          "patching_rect": [
            320,
            1230,
            195,
            22
          ],
          "text": "vst~ 2 2 @prefer VST3 @autosave 0 @parameter_enable 1",
          "saved_object_attributes": {
            "parameter_enable": 1
          },
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Private plug-in host",
              "parameter_shortname": "Host",
              "parameter_type": 3,
              "parameter_invisible": 2
            }
          },
          "numinlets": 2,
          "numoutlets": 8
        }
      },
      {
        "box": {
          "id": "driveRamp",
          "varname": "driveRamp",
          "maxclass": "newobj",
          "patching_rect": [
            65,
            1150,
            195,
            22
          ],
          "text": "p preGain",
          "numinlets": 3,
          "numoutlets": 3,
          "outlettype": [
            "signal",
            "signal",
            "signal"
          ]
        }
      },
      {
        "box": {
          "id": "wrapperOutput",
          "varname": "wrapperOutput",
          "maxclass": "newobj",
          "patching_rect": [
            210,
            1280,
            195,
            22
          ],
          "text": "p postGainAndMeter",
          "numinlets": 8,
          "numoutlets": 3,
          "outlettype": [
            "signal",
            "signal",
            ""
          ]
        }
      },
      {
        "box": {
          "id": "maxHostControl",
          "varname": "maxHostControl",
          "maxclass": "v8.codebox",
          "patching_rect": [
            500,
            1230,
            195,
            22
          ],
          "numinlets": 3,
          "numoutlets": 4
        }
      },
      {
        "box": {
          "id": "hostTurn",
          "varname": "hostTurn",
          "maxclass": "newobj",
          "text": "deferlow",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            30,
            1470,
            65,
            21
          ]
        }
      },
      {
        "box": {
          "id": "ox-collapse",
          "varname": "collapseButton",
          "maxclass": "textbutton",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            "int"
          ],
          "mode": 0,
          "text": "Collapse",
          "texton": "Collapse",
          "fontsize": 9.0,
          "presentation": 1,
          "presentation_rect": [
            67,
            8,
            59,
            15
          ],
          "patching_rect": [
            67,
            8,
            59,
            15
          ],
          "annotation": "Show the compact overview.",
          "annotation_name": "Collapse",
          "fontname": "Arial",
          "rounded": 3.0,
          "textcolor": [
            0.86,
            0.89,
            0.89,
            1
          ],
          "bgcolor": [
            0.24,
            0.26,
            0.26,
            1
          ]
        }
      },
      {
        "box": {
          "id": "ox-collapse-msg",
          "maxclass": "message",
          "text": "wrapperLayout 1",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            100,
            340,
            60,
            20
          ]
        }
      },
      {
        "box": {
          "id": "ox-pretrim",
          "maxclass": "newobj",
          "text": "prepend pretrim",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            80,
            375,
            110,
            20
          ]
        }
      },
      {
        "box": {
          "id": "ox-posttrim",
          "maxclass": "newobj",
          "text": "prepend posttrim",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            80,
            400,
            110,
            20
          ]
        }
      },
      {
        "box": {
          "id": "ox-view-state",
          "varname": "wrapperView",
          "maxclass": "newobj",
          "text": "pattr wrapperView @parameter_enable 1 @thru 0",
          "numinlets": 1,
          "numoutlets": 3,
          "outlettype": [
            "",
            "",
            ""
          ],
          "patching_rect": [
            400,
            690,
            260,
            20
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
              "parameter_mmax": 1,
              "parameter_initial_enable": 1,
              "parameter_initial": [
                0
              ],
              "parameter_invisible": 3,
              "parameter_visible_undoable": 0,
              "parameter_modmode": 0,
              "parameter_longname": "Compact view",
              "parameter_shortname": "Compact view"
            }
          }
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "deltaListen",
            0
          ],
          "destination": [
            "deltaListenCtl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "deltaListenCtl",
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
            "driveRamp",
            0
          ],
          "destination": [
            "wrapperOutput",
            4
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "driveRamp",
            1
          ],
          "destination": [
            "wrapperOutput",
            5
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-alert",
            0
          ],
          "source": [
            "ox-ctrl",
            1
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-driveLinkCtl",
            0
          ],
          "source": [
            "ox-driveLink",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-driveLinkCtl",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-finish",
            0
          ],
          "source": [
            "ox-end",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-finish",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-go",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-low",
            0
          ],
          "source": [
            "ox-init",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-inputMeter",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-go",
            0
          ],
          "source": [
            "ox-low",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-match0ctl",
            0
          ],
          "source": [
            "ox-match0",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-match0ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-match1ctl",
            0
          ],
          "source": [
            "ox-match1",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-match1ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-match2ctl",
            0
          ],
          "source": [
            "ox-match2",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-match2ctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-outputMeter",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-postOutputctl",
            0
          ],
          "source": [
            "ox-postOutput",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-postOutputctl",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-preDrivectl",
            0
          ],
          "source": [
            "ox-preDrive",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctrl",
            0
          ],
          "source": [
            "ox-preDrivectl",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-inputMeter",
            0
          ],
          "order": 1,
          "source": [
            "ox-redraw",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-outputMeter",
            0
          ],
          "order": 0,
          "source": [
            "ox-redraw",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-redraw",
            0
          ],
          "source": [
            "ox-theme",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-face",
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
            "ox-in",
            0
          ],
          "destination": [
            "driveRamp",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "driveRamp",
            0
          ],
          "destination": [
            "maxPlugin",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-in",
            0
          ],
          "destination": [
            "wrapperOutput",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "maxPlugin",
            0
          ],
          "destination": [
            "wrapperOutput",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "wrapperOutput",
            0
          ],
          "destination": [
            "ox-out",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-in",
            1
          ],
          "destination": [
            "driveRamp",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "driveRamp",
            1
          ],
          "destination": [
            "maxPlugin",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-in",
            1
          ],
          "destination": [
            "wrapperOutput",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "maxPlugin",
            1
          ],
          "destination": [
            "wrapperOutput",
            3
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "wrapperOutput",
            1
          ],
          "destination": [
            "ox-out",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-ctrl",
            0
          ],
          "destination": [
            "maxHostControl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "maxHostControl",
            0
          ],
          "destination": [
            "maxPlugin",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "maxHostControl",
            1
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
            "maxHostControl",
            2
          ],
          "destination": [
            "driveRamp",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "maxHostControl",
            3
          ],
          "destination": [
            "wrapperOutput",
            7
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "maxPlugin",
            2
          ],
          "destination": [
            "maxHostControl",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "maxPlugin",
            3
          ],
          "destination": [
            "maxHostControl",
            2
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "wrapperOutput",
            2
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
            "hostTurn",
            0
          ],
          "destination": [
            "maxHostControl",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-collapse",
            0
          ],
          "destination": [
            "ox-collapse-msg",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-collapse-msg",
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
            "ox-preDrive",
            0
          ],
          "destination": [
            "ox-pretrim",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-pretrim",
            0
          ],
          "destination": [
            "ox-face",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-postOutput",
            0
          ],
          "destination": [
            "ox-posttrim",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-posttrim",
            0
          ],
          "destination": [
            "ox-face",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ox-driveLinkCtl",
            0
          ],
          "destination": [
            "ox-face",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "driveRamp",
            2
          ],
          "destination": [
            "wrapperOutput",
            6
          ]
        }
      }
    ],
    "parameters": {
      "deltaListen": [
        "Delta Listen",
        "Delta Listen",
        1
      ],
      "ox-driveLink": [
        "Drive Link",
        "Compensate output",
        0
      ],
      "ox-postOutput": [
        "Post Gain",
        "Post Gain",
        0
      ],
      "ox-preDrive": [
        "Pre Gain",
        "Pre Gain",
        0
      ],
      "inherited_shortname": 1,
      "ox-view-state": [
        "Compact view",
        "Compact view",
        0
      ],
      "ox-match0": [
        "Gain Match LUFS",
        "Match LUFS",
        0
      ],
      "ox-match1": [
        "Gain Match RMS",
        "Match RMS",
        0
      ],
      "ox-match2": [
        "Gain Match Peak",
        "Match Peak",
        0
      ]
    },
    "latency": 0,
    "is_mpe": 0,
    "external_mpe_tuning_enabled": 0,
    "minimum_live_version": "12.4",
    "minimum_max_version": "9.1.4",
    "platform_compatibility": 0,
    "project": {
      "version": 1,
      "creationdate": 3590052493,
      "modificationdate": 3590052493,
      "viewrect": [
        0.0,
        0.0,
        300.0,
        500.0
      ],
      "autoorganize": 1,
      "hideprojectwindow": 1,
      "showdependencies": 1,
      "autolocalize": 0,
      "contents": {
        "patchers": {}
      },
      "layout": {},
      "searchpath": {},
      "detailsvisible": 0,
      "amxdtype": 1633771873,
      "readonly": 0,
      "devpathtype": 0,
      "devpath": ".",
      "sortmode": 0,
      "viewmode": 0,
      "includepackages": 0
    },
    "autosave": 0,
    "editing_bgcolor": [
      0.12,
      0.15,
      0.19,
      1.0
    ],
    "saved_attribute_attributes": {
      "editing_bgcolor": {
        "expression": ""
      }
    },
    "oscreceiveudpport": 0,
    "dependency_cache": []
  }
}
