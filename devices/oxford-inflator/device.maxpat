{
  "patcher": {
    "description": "Sonnox Oxford Inflator VST3 · stereo",
    "tags": "VST3 Sonnox",
    "digest": "Oxford Inflator",
    "boxes": [
      {
        "box": {
          "background": 1,
          "filename": "oxford-panel-v1.js",
          "id": "ox-face",
          "ignoreclick": 1,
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
            318.0,
            169.0
          ],
          "presentation": 1,
          "presentation_rect": [
            0.0,
            0.0,
            318.0,
            169.0
          ],
          "varname": "face"
        }
      },
      {
        "box": {
          "fontsize": 11.0,
          "id": "obj-8",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.slider",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            5.0,
            29.0,
            54.0,
            132.0
          ],
          "presentation": 1,
          "presentation_rect": [
            5.0,
            29.0,
            54.0,
            132.0
          ],
          "saved_attribute_attributes": {
            "textcolor": {
              "expression": ""
            },
            "trioncolor": {
              "expression": ""
            },
            "valueof": {
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Input Gain",
              "parameter_mmax": 12.0,
              "parameter_mmin": -6.0,
              "parameter_modmode": 0,
              "parameter_shortname": "Input",
              "parameter_type": 0,
              "parameter_unitstyle": 4
            }
          },
          "textcolor": [
            0.91,
            0.94,
            0.98,
            1.0
          ],
          "trioncolor": [
            0.45,
            0.77,
            0.87,
            1.0
          ],
          "varname": "input",
          "annotation": "Adjusts the signal level feeding Oxford Inflator's own processing.",
          "annotation_name": "Input Gain"
        }
      },
      {
        "box": {
          "id": "ox-ctl0",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            15.0,
            216.0,
            117.0,
            20.0
          ],
          "text": "prepend control 0",
          "varname": "ctl0"
        }
      },
      {
        "box": {
          "fontsize": 11.0,
          "id": "obj-10",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.slider",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            67.0,
            29.0,
            54.0,
            132.0
          ],
          "presentation": 1,
          "presentation_rect": [
            67.0,
            29.0,
            54.0,
            132.0
          ],
          "saved_attribute_attributes": {
            "textcolor": {
              "expression": ""
            },
            "trioncolor": {
              "expression": ""
            },
            "valueof": {
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Effect",
              "parameter_mmax": 100.0,
              "parameter_modmode": 0,
              "parameter_shortname": "Effect",
              "parameter_type": 0,
              "parameter_unitstyle": 5
            }
          },
          "textcolor": [
            0.91,
            0.94,
            0.98,
            1.0
          ],
          "trioncolor": [
            0.45,
            0.77,
            0.87,
            1.0
          ],
          "varname": "amount",
          "annotation": "Sets the amount of harmonic enhancement applied by Oxford Inflator.",
          "annotation_name": "Effect"
        }
      },
      {
        "box": {
          "id": "ox-ctl1",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            144.0,
            216.0,
            117.0,
            20.0
          ],
          "text": "prepend control 1",
          "varname": "ctl1"
        }
      },
      {
        "box": {
          "fontsize": 11.0,
          "id": "obj-12",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.slider",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            195.0,
            29.0,
            54.0,
            132.0
          ],
          "presentation": 1,
          "presentation_rect": [
            195.0,
            29.0,
            54.0,
            132.0
          ],
          "saved_attribute_attributes": {
            "textcolor": {
              "expression": ""
            },
            "trioncolor": {
              "expression": ""
            },
            "valueof": {
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Curve",
              "parameter_mmax": 50.0,
              "parameter_mmin": -50.0,
              "parameter_modmode": 0,
              "parameter_shortname": "Curve",
              "parameter_type": 0,
              "parameter_unitstyle": 1
            }
          },
          "textcolor": [
            0.91,
            0.94,
            0.98,
            1.0
          ],
          "trioncolor": [
            0.45,
            0.77,
            0.87,
            1.0
          ],
          "varname": "curve",
          "annotation": "Changes the harmonic character of the effect.",
          "annotation_name": "Curve"
        }
      },
      {
        "box": {
          "id": "ox-ctl2",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            273.0,
            216.0,
            117.0,
            20.0
          ],
          "text": "prepend control 2",
          "varname": "ctl2"
        }
      },
      {
        "box": {
          "fontsize": 11.0,
          "id": "obj-14",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.slider",
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            "float"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            259.0,
            29.0,
            54.0,
            132.0
          ],
          "presentation": 1,
          "presentation_rect": [
            259.0,
            29.0,
            54.0,
            132.0
          ],
          "saved_attribute_attributes": {
            "textcolor": {
              "expression": ""
            },
            "trioncolor": {
              "expression": ""
            },
            "valueof": {
              "parameter_initial": [
                0
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Output Gain",
              "parameter_mmax": 0.0,
              "parameter_mmin": -12.0,
              "parameter_modmode": 0,
              "parameter_shortname": "Output",
              "parameter_type": 0,
              "parameter_unitstyle": 4
            }
          },
          "textcolor": [
            0.91,
            0.94,
            0.98,
            1.0
          ],
          "trioncolor": [
            0.45,
            0.77,
            0.87,
            1.0
          ],
          "varname": "output",
          "annotation": "Adjusts the level leaving Oxford Inflator before the wrapper's Post Gain and output compensation.",
          "annotation_name": "Output Gain"
        }
      },
      {
        "box": {
          "id": "ox-ctl3",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            402.0,
            216.0,
            117.0,
            20.0
          ],
          "text": "prepend control 3",
          "varname": "ctl3"
        }
      },
      {
        "box": {
          "activebgoncolor": [
            0.3,
            0.55,
            0.6,
            1.0
          ],
          "fontsize": 11.0,
          "id": "obj-16",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.toggle",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            129.0,
            130.0,
            58.0,
            26.0
          ],
          "presentation": 1,
          "presentation_rect": [
            129.0,
            130.0,
            58.0,
            26.0
          ],
          "saved_attribute_attributes": {
            "activebgoncolor": {
              "expression": ""
            },
            "valueof": {
              "parameter_enum": [
                "Off",
                "On"
              ],
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Effect In",
              "parameter_mmax": 1,
              "parameter_modmode": 0,
              "parameter_shortname": "Effect In",
              "parameter_type": 2,
              "parameter_unitstyle": 9
            }
          },
          "varname": "effectIn",
          "annotation": "Switches Oxford Inflator's enhancement on or off.",
          "annotation_name": "Effect In"
        }
      },
      {
        "box": {
          "id": "ox-ctl4",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            15.0,
            246.0,
            117.0,
            20.0
          ],
          "text": "prepend control 4",
          "varname": "ctl4"
        }
      },
      {
        "box": {
          "activebgoncolor": [
            0.3,
            0.55,
            0.6,
            1.0
          ],
          "fontsize": 11.0,
          "id": "obj-18",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.toggle",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            129.0,
            98.0,
            58.0,
            26.0
          ],
          "presentation": 1,
          "presentation_rect": [
            129.0,
            98.0,
            58.0,
            26.0
          ],
          "saved_attribute_attributes": {
            "activebgoncolor": {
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
              "parameter_longname": "Band Split",
              "parameter_mmax": 1,
              "parameter_modmode": 0,
              "parameter_shortname": "Band Split",
              "parameter_type": 2,
              "parameter_unitstyle": 9
            }
          },
          "varname": "split",
          "annotation": "Applies Oxford Inflator to low, mid and high bands separately. Turn it off for full-range processing.",
          "annotation_name": "Band Split"
        }
      },
      {
        "box": {
          "id": "ox-ctl5",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            144.0,
            246.0,
            117.0,
            20.0
          ],
          "text": "prepend control 5",
          "varname": "ctl5"
        }
      },
      {
        "box": {
          "activebgoncolor": [
            0.3,
            0.55,
            0.6,
            1.0
          ],
          "fontsize": 11.0,
          "id": "obj-20",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.toggle",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            "int"
          ],
          "parameter_enable": 1,
          "patching_rect": [
            129.0,
            66.0,
            58.0,
            26.0
          ],
          "presentation": 1,
          "presentation_rect": [
            129.0,
            66.0,
            58.0,
            26.0
          ],
          "saved_attribute_attributes": {
            "activebgoncolor": {
              "expression": ""
            },
            "valueof": {
              "parameter_enum": [
                "Off",
                "On"
              ],
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1,
              "parameter_longname": "Clip 0 dB",
              "parameter_mmax": 1,
              "parameter_modmode": 0,
              "parameter_shortname": "Clip 0 dB",
              "parameter_type": 2,
              "parameter_unitstyle": 9
            }
          },
          "varname": "clip",
          "annotation": "Clips the signal feeding the Oxford Inflator effect at 0 dBFS.",
          "annotation_name": "Clip 0 dB"
        }
      },
      {
        "box": {
          "id": "ox-ctl6",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            273.0,
            246.0,
            117.0,
            20.0
          ],
          "text": "prepend control 6",
          "varname": "ctl6"
        }
      },
      {
        "box": {
          "id": "obj-22",
          "maxclass": "live.toggle",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "parameter_enable": 1,
          "patching_rect": [
            740.0,
            28.0,
            20.0,
            20.0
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
              "parameter_invisible": 1,
              "parameter_longname": "VST3 Bypass",
              "parameter_mmax": 1,
              "parameter_modmode": 0,
              "parameter_shortname": "VST3 Bypass",
              "parameter_type": 2,
              "parameter_unitstyle": 9
            }
          },
          "varname": "hostBypass"
        }
      },
      {
        "box": {
          "id": "ox-ctl7",
          "maxclass": "newobj",
          "numinlets": 1,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            402.0,
            246.0,
            117.0,
            20.0
          ],
          "text": "prepend control 7",
          "varname": "ctl7"
        }
      },
      {
        "box": {
          "fontsize": 11.0,
          "id": "obj-7",
          "jspainterfile": "wrapper-transparent.js",
          "maxclass": "live.text",
          "mode": 0,
          "numinlets": 1,
          "numoutlets": 2,
          "outlettype": [
            "",
            ""
          ],
          "parameter_enable": 0,
          "patching_rect": [
            250.0,
            144.0,
            103.0,
            21.0
          ],
          "presentation": 1,
          "presentation_rect": [
            2.0,
            2.0,
            314.0,
            23.0
          ],
          "text": "Öppna plugin",
          "texton": "Öppna plugin",
          "varname": "editorButton",
          "annotation": "Opens the Oxford Inflator plug-in editor.",
          "annotation_name": "Open plug-in"
        }
      },
      {
        "box": {
          "id": "ox-edit",
          "maxclass": "message",
          "numinlets": 2,
          "numoutlets": 1,
          "outlettype": [
            ""
          ],
          "patching_rect": [
            890.0,
            375.0,
            93.0,
            20.0
          ],
          "text": "action",
          "varname": "edit"
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "destination": [
            "ox-ctl1",
            0
          ],
          "source": [
            "obj-10",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctl2",
            0
          ],
          "source": [
            "obj-12",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctl3",
            0
          ],
          "source": [
            "obj-14",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctl4",
            0
          ],
          "source": [
            "obj-16",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctl5",
            0
          ],
          "source": [
            "obj-18",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctl6",
            0
          ],
          "source": [
            "obj-20",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctl7",
            0
          ],
          "source": [
            "obj-22",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-edit",
            0
          ],
          "source": [
            "obj-7",
            0
          ]
        }
      },
      {
        "patchline": {
          "destination": [
            "ox-ctl0",
            0
          ],
          "source": [
            "obj-8",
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
            "ox-ctl0",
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
            "ox-ctl1",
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
            "ox-ctl2",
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
            "ox-ctl3",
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
            "ox-ctl4",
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
            "ox-ctl5",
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
            "ox-ctl6",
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
            "ox-ctl7",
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
            "ox-edit",
            0
          ]
        }
      }
    ],
    "parameters": {
      "obj-10": [
        "Effect",
        "Effect",
        0
      ],
      "obj-12": [
        "Curve",
        "Curve",
        0
      ],
      "obj-14": [
        "Output Gain",
        "Output",
        0
      ],
      "obj-16": [
        "Effect In",
        "Effect In",
        0
      ],
      "obj-18": [
        "Band Split",
        "Band Split",
        0
      ],
      "obj-20": [
        "Clip 0 dB",
        "Clip 0 dB",
        0
      ],
      "obj-22": [
        "VST3 Bypass",
        "VST3 Bypass",
        0
      ],
      "obj-8": [
        "Input Gain",
        "Input",
        0
      ],
      "parameterbanks": {
        "0": {
          "index": 0,
          "name": "Oxford Inflator",
          "parameters": [
            "Input Gain",
            "Effect",
            "Curve",
            "Output Gain",
            "Effect In",
            "Band Split",
            "Clip 0 dB",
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
