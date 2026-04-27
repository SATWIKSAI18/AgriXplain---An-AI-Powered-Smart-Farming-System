import tensorflow_datasets as tfds

# This will download and extract dataset automatically
dataset, info = tfds.load(
    "plant_village",
    split="train",
    with_info=True,
    data_dir="dataset_storage"  # folder where data will be stored
)

print("Dataset downloaded successfully!")
print("Number of samples:", info.splits["train"].num_examples)
