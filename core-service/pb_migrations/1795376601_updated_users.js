/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("_pb_users_auth_")

  // add field
  collection.fields.addAt(10, new Field({
    "help": "",
    "hidden": false,
    "id": "select2288645505",
    "maxSelect": 8,
    "name": "minat",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "alam",
      "sejarah",
      "kafe-foto",
      "workshop-budaya",
      "hiburan",
      "makanan",
      "kerajinan",
      "fesyen"
    ]
  }))

  return app.save(collection)
}, (app) => {
  const collection = app.findCollectionByNameOrId("_pb_users_auth_")

  // remove field
  collection.fields.removeById("select2288645505")

  return app.save(collection)
})
