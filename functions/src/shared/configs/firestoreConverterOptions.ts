export const firestoreConverterOptions = <T>() =>
    (
        {
            fromFirestore: (snapshot: FirebaseFirestore.QueryDocumentSnapshot): T =>
                snapshot.data() as T,
            toFirestore: (object: T | Partial<T>): FirebaseFirestore.DocumentData =>
                object,
        }
    );
